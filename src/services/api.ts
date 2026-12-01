import { getSecureItem, saveSecureItem, deleteSecureItem } from '@/utils/secureStorage';
import type {
  MenuItem,
  Order,
  User,
  MembershipResponse,
  MembershipPlansResponse,
  MembershipTierId,
  PromoCodeInfo,
  FarrelRequestPayload,
  FarrelResponse,
} from '@/types';

const TOKEN_KEY = 'farsly_jwt_token';
const DEFAULT_API_URL = 'https://farsly-api.kotaawan.net';
const REQUEST_TIMEOUT_MS = 15000;

/**
 * Custom error preserving HTTP status code from API responses.
 */
export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number = 0) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function normalizeBaseUrl(url: string): string {
  return url.trim().replace(/\/+$/, '');
}

function isPrivateOrLocalUrl(url: string): boolean {
  try {
    const { hostname } = new URL(url);
    const host = hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host === '::1' ||
      host === '[::1]'
    ) {
      return true;
    }
    if (host.startsWith('10.') || host.startsWith('192.168.')) {
      return true;
    }
    const match172 = /^172\.(\d{1,3})\./.exec(host);
    if (match172) {
      const secondOctet = Number(match172[1]);
      if (secondOctet >= 16 && secondOctet <= 31) {
        return true;
      }
    }
    return false;
  } catch {
    return true;
  }
}

/**
 * Resolve backend base URL from EXPO_PUBLIC_API_URL, ignoring stale LAN/local
 * addresses and falling back cleanly to the deployed Coolify endpoint.
 */
function resolveInitialBaseUrl(): string {
  const envUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (envUrl && (envUrl.startsWith('https://') || envUrl.startsWith('http://'))) {
    const normalized = normalizeBaseUrl(envUrl);
    if (!isPrivateOrLocalUrl(normalized)) {
      return normalized;
    }
    console.warn(
      `[Farsly Mobile API] Ignoring local/LAN EXPO_PUBLIC_API_URL (${normalized}); defaulting to ${DEFAULT_API_URL}`,
    );
  }
  return DEFAULT_API_URL;
}

let currentBaseUrl = resolveInitialBaseUrl();

type UnauthorizedHandler = () => void;
let unauthorizedHandler: UnauthorizedHandler | null = null;

export function setOnUnauthorized(handler: UnauthorizedHandler | null) {
  unauthorizedHandler = handler;
}

export function setBaseUrl(url: string) {
  currentBaseUrl = normalizeBaseUrl(url);
}

export function getBaseUrl(): string {
  return currentBaseUrl;
}

export async function getStoredToken(): Promise<string | null> {
  return getSecureItem(TOKEN_KEY);
}

export async function storeToken(token: string): Promise<void> {
  await saveSecureItem(TOKEN_KEY, token);
}

export async function removeStoredToken(): Promise<void> {
  await deleteSecureItem(TOKEN_KEY);
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${currentBaseUrl}${cleanPath}`;
  const token = await getStoredToken();

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      ...options,
      headers,
      signal: controller.signal,
    });

    if (response.status === 204) {
      return {} as T;
    }

    const contentType = response.headers.get('content-type') || '';
    let data: any = {};
    if (contentType.includes('application/json')) {
      try {
        data = await response.json();
      } catch {
        data = {};
      }
    }

    if (!response.ok) {
      if (response.status === 401) {
        if (token) {
          await removeStoredToken();
          unauthorizedHandler?.();
        }
        const message =
          data?.error || data?.message || 'Your session has expired. Please sign in again.';
        console.error(`[Farsly Mobile API] HTTP 401: ${options.method || 'GET'} ${url} - ${message}`);
        throw new ApiError(message, 401);
      }

      const message =
        data?.error ||
        data?.message ||
        `Request failed with status ${response.status}`;
      console.error(`[Farsly Mobile API] HTTP ${response.status}: ${options.method || 'GET'} ${url} - ${message}`);
      throw new ApiError(message, response.status);
    }

    return data as T;
  } catch (error: any) {
    if (error instanceof ApiError) {
      throw error;
    }
    if (error?.name === 'AbortError') {
      console.error(`[Farsly Mobile API] Timeout (${REQUEST_TIMEOUT_MS}ms): ${options.method || 'GET'} ${url}`);
      throw new ApiError(
        `Request timed out connecting to ${currentBaseUrl}. Please check your connection and try again.`,
        408,
      );
    }
    console.error(`[Farsly Mobile API] Network failure: ${options.method || 'GET'} ${url}`, error);
    throw new ApiError(
      `Unable to reach Farsly server (${currentBaseUrl}): ${error?.message || 'Network error'}`,
      0,
    );
  } finally {
    clearTimeout(timeoutId);
  }
}

/* ──────────────────────────────────────────
   Auth API
   ────────────────────────────────────────── */

export async function apiLogin(email: string, password: string): Promise<{ user: User; token: string }> {
  const data = await request<{ user: User; token: string }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
  });
  if (!data?.token || !data?.user) {
    throw new ApiError(`Unexpected authentication response from ${currentBaseUrl}.`, 502);
  }
  await storeToken(data.token);
  return data;
}

export async function apiRegister(
  name: string,
  email: string,
  password: string,
  role: 'customer' | 'restaurant' = 'customer',
): Promise<{ user: User; token: string }> {
  const data = await request<{ user: User; token: string }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name: name.trim(), email: email.trim().toLowerCase(), password, role }),
  });
  if (!data?.token || !data?.user) {
    throw new ApiError(`Unexpected authentication response from ${currentBaseUrl}.`, 502);
  }
  await storeToken(data.token);
  return data;
}

export async function apiGetMe(): Promise<{ user: User }> {
  return request<{ user: User }>('/api/auth/me');
}

export async function apiLogout(): Promise<void> {
  await removeStoredToken();
}

/* ──────────────────────────────────────────
   Menu API
   ────────────────────────────────────────── */

export async function apiGetMenu(): Promise<MenuItem[]> {
  return request<MenuItem[]>('/api/menu');
}

export async function apiGetMenuItem(id: string): Promise<MenuItem> {
  return request<MenuItem>(`/api/menu/${encodeURIComponent(id)}`);
}

/* ──────────────────────────────────────────
   Cart API
   ────────────────────────────────────────── */

export interface BackendCartItem {
  id: number;
  userId: number;
  menuItemId: string;
  quantity: number;
  notes: string;
  item: {
    id: string;
    name: string;
    category: string;
    description: string;
    price: string;
    numericPrice: number;
    image: string | null;
    available: boolean;
  };
}

export interface BackendCartResponse {
  items: BackendCartItem[];
  itemCount: number;
  subtotal: string;
  numericSubtotal: number;
}

export async function apiGetCart(): Promise<BackendCartResponse> {
  return request<BackendCartResponse>('/api/cart');
}

export async function apiAddToCart(
  menuItemId: string,
  quantity: number = 1,
  notes: string = '',
): Promise<BackendCartItem> {
  return request<BackendCartItem>('/api/cart', {
    method: 'POST',
    body: JSON.stringify({ menuItemId, quantity, notes }),
  });
}

export async function apiUpdateCartItem(
  itemId: string | number,
  quantity: number,
  notes?: string,
): Promise<BackendCartItem | { message: string; id: number }> {
  return request(`/api/cart/${encodeURIComponent(String(itemId))}`, {
    method: 'PUT',
    body: JSON.stringify(notes !== undefined ? { quantity, notes } : { quantity }),
  });
}

export async function apiRemoveCartItem(itemId: string | number): Promise<void> {
  await request(`/api/cart/${encodeURIComponent(String(itemId))}`, {
    method: 'DELETE',
  });
}

export async function apiClearCart(): Promise<void> {
  await request('/api/cart', {
    method: 'DELETE',
  });
}

/* ──────────────────────────────────────────
   Favorites API
   ────────────────────────────────────────── */

export async function apiGetFavorites(): Promise<MenuItem[]> {
  return request<MenuItem[]>('/api/favorites');
}

export async function apiAddFavorite(menuId: string): Promise<void> {
  await request(`/api/favorites/${encodeURIComponent(menuId)}`, {
    method: 'POST',
  });
}

export async function apiRemoveFavorite(menuId: string): Promise<void> {
  await request(`/api/favorites/${encodeURIComponent(menuId)}`, {
    method: 'DELETE',
  });
}

/* ──────────────────────────────────────────
   Orders API
   ────────────────────────────────────────── */

export async function apiGetOrders(): Promise<Order[]> {
  return request<Order[]>('/api/orders');
}

export async function apiGetOrder(id: string): Promise<Order> {
  return request<Order>(`/api/orders/${encodeURIComponent(id)}`);
}

export interface CreateOrderPayload {
  items: Array<{
    menuItemId: string;
    quantity: number;
  }>;
  orderType: string;
  notes?: string;
  promoCode?: string;
}

export async function apiCreateOrder(payload: CreateOrderPayload): Promise<Order> {
  return request<Order>('/api/orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function apiValidatePromo(
  promoCode: string,
  subtotal: number,
): Promise<{ valid: boolean; promo: PromoCodeInfo; discountAmount: number }> {
  return request('/api/orders/validate-promo', {
    method: 'POST',
    body: JSON.stringify({ promoCode, subtotal }),
  });
}

/* ──────────────────────────────────────────
   Farrel AI Meal Assistant
   ────────────────────────────────────────── */

export async function apiAskFarrel(payload: FarrelRequestPayload): Promise<FarrelResponse> {
  return request<FarrelResponse>('/api/ai/farrel', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function apiCancelOrder(id: string): Promise<Order> {
  return request<Order>(`/api/orders/${encodeURIComponent(id)}/cancel`, {
    method: 'POST',
  });
}

/* ──────────────────────────────────────────
   Membership (Farsly Club) API
   ────────────────────────────────────────── */

export async function apiGetMembershipPlans(): Promise<MembershipPlansResponse> {
  return request<MembershipPlansResponse>('/api/membership/plans');
}

export async function apiGetMembership(): Promise<MembershipResponse> {
  return request<MembershipResponse>('/api/membership');
}

export async function apiEnrollMembership(tier?: MembershipTierId): Promise<MembershipResponse> {
  return request<MembershipResponse>('/api/membership/enroll', {
    method: 'POST',
    body: JSON.stringify(tier ? { tier } : {}),
  });
}

export async function apiUpgradeMembership(tier: MembershipTierId): Promise<MembershipResponse> {
  return request<MembershipResponse>('/api/membership/upgrade', {
    method: 'POST',
    body: JSON.stringify({ tier }),
  });
}

export async function apiRenewMembership(): Promise<MembershipResponse> {
  return request<MembershipResponse>('/api/membership/renew', {
    method: 'POST',
  });
}

export async function apiRedeemVoucher(voucherCode: string): Promise<MembershipResponse> {
  return request<MembershipResponse>('/api/membership/redeem', {
    method: 'POST',
    body: JSON.stringify({ voucherCode }),
  });
}

/* ──────────────────────────────────────────
   Health Check
   ────────────────────────────────────────── */

export async function apiHealthCheck(): Promise<{
  status: string;
  database?: string;
  timestamp: string;
}> {
  return request('/api/health');
}
