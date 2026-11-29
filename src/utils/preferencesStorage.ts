import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  ADDRESSES: 'farsly_pref_addresses',
  PAYMENT: 'farsly_pref_payment',
  DIETARY: 'farsly_pref_dietary',
  NOTIFICATIONS: 'farsly_pref_notifications',
};

export interface SavedAddress {
  id: string;
  label: string;
  street: string;
  notes?: string;
  isDefault: boolean;
}

export type PaymentMethodId = 'cod' | 'card' | 'ewallet';

export interface PaymentPreferences {
  selectedMethod: PaymentMethodId;
  cardNickname?: string;
}

export interface DietaryPreferences {
  tags: string[];
  allergyNotes: string;
}

export interface NotificationPreferences {
  orderUpdates: boolean;
  promotionsAndRewards: boolean;
  newSeasonalBowls: boolean;
}

export const DEFAULT_PAYMENT_PREFS: PaymentPreferences = {
  selectedMethod: 'cod',
  cardNickname: '',
};

export const DEFAULT_DIETARY_PREFS: DietaryPreferences = {
  tags: [],
  allergyNotes: '',
};

export const DEFAULT_NOTIFICATION_PREFS: NotificationPreferences = {
  orderUpdates: true,
  promotionsAndRewards: true,
  newSeasonalBowls: true,
};

export async function loadSavedAddresses(): Promise<SavedAddress[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.ADDRESSES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveAddresses(addresses: SavedAddress[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.ADDRESSES, JSON.stringify(addresses));
}

export async function loadPaymentPreferences(): Promise<PaymentPreferences> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.PAYMENT);
    if (!raw) return DEFAULT_PAYMENT_PREFS;
    return { ...DEFAULT_PAYMENT_PREFS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PAYMENT_PREFS;
  }
}

export async function savePaymentPreferences(prefs: PaymentPreferences): Promise<void> {
  await AsyncStorage.setItem(KEYS.PAYMENT, JSON.stringify(prefs));
}

export async function loadDietaryPreferences(): Promise<DietaryPreferences> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.DIETARY);
    if (!raw) return DEFAULT_DIETARY_PREFS;
    const parsed = JSON.parse(raw);
    return {
      tags: Array.isArray(parsed.tags) ? parsed.tags : [],
      allergyNotes: typeof parsed.allergyNotes === 'string' ? parsed.allergyNotes : '',
    };
  } catch {
    return DEFAULT_DIETARY_PREFS;
  }
}

export async function saveDietaryPreferences(prefs: DietaryPreferences): Promise<void> {
  await AsyncStorage.setItem(KEYS.DIETARY, JSON.stringify(prefs));
}

export async function loadNotificationPreferences(): Promise<NotificationPreferences> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.NOTIFICATIONS);
    if (!raw) return DEFAULT_NOTIFICATION_PREFS;
    return { ...DEFAULT_NOTIFICATION_PREFS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_NOTIFICATION_PREFS;
  }
}

export async function saveNotificationPreferences(prefs: NotificationPreferences): Promise<void> {
  await AsyncStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify(prefs));
}
