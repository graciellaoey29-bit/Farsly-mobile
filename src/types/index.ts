export interface MenuItem {
  id: string;
  name: string;
  category: string;
  description: string;
  price: string; // e.g. "$16.90"
  calories: string; // e.g. "520"
  protein: string; // e.g. "42g"
  rating: number;
  reviewCount: number;
  badge: string | null; // e.g. "POPULAR", "NEW", "SEASONAL", "ORGANIC"
  ingredients: string[];
  image: string | null;
  available: boolean;
}

export interface CartItem {
  menuItemId: string;
  name: string;
  price: number; // numeric price e.g. 16.90
  priceFormatted: string; // e.g. "$16.90"
  quantity: number;
  image: string | null;
  customIngredients?: string[];
}

export interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string; // e.g. "ORD-1006"
  customerId: number;
  customerName: string;
  orderType: string; // "Delivery" | "Takeaway" | "Pickup" | "Dine-in"
  items: OrderItem[];
  totalPrice: number;
  status: 'pending' | 'processing' | 'completed' | 'cancelled';
  notes: string;
  createdAt: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'customer' | 'restaurant';
}

export type CategoryFilter = 'All' | 'Poke' | 'Salads' | 'Wraps' | 'Seasonal' | 'Drinks';

export type MembershipTierId = 'Seedling' | 'Garden' | 'Canopy';

export interface MembershipTierInfo {
  id: MembershipTierId;
  name: string;
  emoji: string;
  minPoints: number;
  maxPoints: number | null;
  rangeLabel: string;
  discountPercent: number;
  freeDeliveryThreshold: number;
  perks: string[];
}

export interface MembershipVoucher {
  code: string;
  title: string;
  description: string;
  pointsRequired: number;
  isFree: boolean;
}

export interface MembershipRedemption {
  id: number;
  voucherCode: string;
  voucherTitle: string;
  pointsSpent: number;
  redeemedAt: string;
}

export interface MembershipAccount {
  id: number;
  userId: number;
  memberCode: string;
  tier: MembershipTierId;
  tierDetails: MembershipTierInfo;
  points: number;
  lifetimePoints: number;
  status: 'active' | 'expired';
  enrolledAt: string;
  expiresAt: string;
  updatedAt: string;
  nextTier: MembershipTierId | null;
  pointsToNextTier: number;
  progressPercent: number;
}

export interface MembershipResponse {
  enrolled: boolean;
  membership: MembershipAccount | null;
  tiers: MembershipTierInfo[];
  vouchers: MembershipVoucher[];
  redemptions: MembershipRedemption[];
  message?: string;
  redeemedVoucher?: MembershipVoucher;
}

export interface MembershipPlansResponse {
  tiers: MembershipTierInfo[];
  vouchers: MembershipVoucher[];
  earnRate: string;
}

export interface PromoCodeInfo {
  code: string;
  title: string;
  description: string;
  discountType: 'percent' | 'fixed';
  discountValue: number;
  minSubtotal?: number;
}

export interface FarrelRecommendation {
  id: string;
  reason: string;
  item: MenuItem;
}

export interface FarrelRequestPayload {
  message?: string;
  flavor?: string;
  activity?: string;
  dietary?: string[];
  budget?: number;
  surpriseMe?: boolean;
  history?: Array<{ role: 'user' | 'assistant'; text: string }>;
}

export interface FarrelResponse {
  reply: string;
  recommendations: FarrelRecommendation[];
  promo: PromoCodeInfo | null;
  source: 'gemini' | 'curated';
}
