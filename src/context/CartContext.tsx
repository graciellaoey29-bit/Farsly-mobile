import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  type ReactNode,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  apiGetCart,
  apiAddToCart,
  apiUpdateCartItem,
  apiRemoveCartItem,
  apiClearCart,
} from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import type { CartItem, MenuItem, PromoCodeInfo } from '@/types';

const CART_KEY = 'farsly_cart';
const PROMO_KEY = 'farsly_promo';

interface CartContextType {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  addMenuItem: (menuItem: MenuItem, quantity?: number) => void;
  removeItem: (menuItemId: string) => void;
  updateQuantity: (menuItemId: string, quantity: number) => void;
  clearCart: () => void;
  itemCount: number;
  subtotal: number;
  formattedSubtotal: string;
  appliedPromo: PromoCodeInfo | null;
  applyPromo: (promo: PromoCodeInfo | null) => void;
  clearPromo: () => void;
  promoDiscount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const isCustomer = isAuthenticated && user?.role === 'customer';

  const [items, setItems] = useState<CartItem[]>([]);
  const [appliedPromo, setAppliedPromo] = useState<PromoCodeInfo | null>(null);
  const [loaded, setLoaded] = useState(false);

  // Restore cart & promo from AsyncStorage and sync with live /api/cart when signed in as customer
  useEffect(() => {
    let isMounted = true;

    async function hydrate() {
      try {
        const [rawCart, rawPromo] = await Promise.all([
          AsyncStorage.getItem(CART_KEY),
          AsyncStorage.getItem(PROMO_KEY),
        ]);
        const localItems: CartItem[] = rawCart ? (JSON.parse(rawCart) as CartItem[]) : [];
        if (isMounted && rawPromo) {
          try {
            setAppliedPromo(JSON.parse(rawPromo) as PromoCodeInfo);
          } catch {
            // ignore corrupted promo cache
          }
        }

        if (isCustomer) {
          const remote = await apiGetCart();
          if (isMounted && Array.isArray(remote?.items)) {
            if (remote.items.length > 0) {
              const mapped: CartItem[] = remote.items.map((r) => ({
                menuItemId: r.menuItemId,
                name: r.item.name,
                price: r.item.numericPrice,
                priceFormatted: r.item.price,
                quantity: r.quantity,
                image: r.item.image,
                customIngredients: r.notes ? r.notes.split(', ') : undefined,
              }));
              setItems(mapped);
              return;
            }
          }
        }

        if (isMounted && localItems.length > 0) {
          setItems(localItems);
        }
      } catch {
        const raw = await AsyncStorage.getItem(CART_KEY).catch(() => null);
        if (isMounted && raw) {
          try {
            setItems(JSON.parse(raw) as CartItem[]);
          } catch {
            // ignore corrupted storage
          }
        }
      } finally {
        if (isMounted) setLoaded(true);
      }
    }

    hydrate();
    return () => {
      isMounted = false;
    };
  }, [isCustomer, user?.id]);

  // Persist cart locally whenever it changes (after initial load)
  useEffect(() => {
    if (loaded) {
      AsyncStorage.setItem(CART_KEY, JSON.stringify(items)).catch(() => {});
    }
  }, [items, loaded]);

  useEffect(() => {
    if (loaded) {
      if (appliedPromo) {
        AsyncStorage.setItem(PROMO_KEY, JSON.stringify(appliedPromo)).catch(() => {});
      } else {
        AsyncStorage.removeItem(PROMO_KEY).catch(() => {});
      }
    }
  }, [appliedPromo, loaded]);

  const addItem = useCallback(
    (item: CartItem) => {
      setItems((prev) => {
        const existing = prev.find((i) => i.menuItemId === item.menuItemId);
        if (existing) {
          return prev.map((i) =>
            i.menuItemId === item.menuItemId
              ? { ...i, quantity: i.quantity + item.quantity }
              : i,
          );
        }
        return [...prev, item];
      });

      if (isCustomer) {
        const notes = item.customIngredients?.join(', ') || '';
        apiAddToCart(item.menuItemId, item.quantity, notes).catch(() => {});
      }
    },
    [isCustomer],
  );

  const addMenuItem = useCallback(
    (menuItem: MenuItem, quantity: number = 1) => {
      const numericPrice = parseFloat(menuItem.price.replace(/[^0-9.]/g, '')) || 0;
      addItem({
        menuItemId: menuItem.id,
        name: menuItem.name,
        price: numericPrice,
        priceFormatted: menuItem.price,
        quantity,
        image: menuItem.image,
      });
    },
    [addItem],
  );

  const removeItem = useCallback(
    (menuItemId: string) => {
      setItems((prev) => prev.filter((i) => i.menuItemId !== menuItemId));
      if (isCustomer) {
        apiRemoveCartItem(menuItemId).catch(() => {});
      }
    },
    [isCustomer],
  );

  const updateQuantity = useCallback(
    (menuItemId: string, quantity: number) => {
      if (quantity <= 0) {
        setItems((prev) => prev.filter((i) => i.menuItemId !== menuItemId));
        if (isCustomer) {
          apiRemoveCartItem(menuItemId).catch(() => {});
        }
      } else {
        setItems((prev) =>
          prev.map((i) =>
            i.menuItemId === menuItemId ? { ...i, quantity } : i,
          ),
        );
        if (isCustomer) {
          apiUpdateCartItem(menuItemId, quantity).catch(() => {});
        }
      }
    },
    [isCustomer],
  );

  const clearCart = useCallback(() => {
    setItems([]);
    setAppliedPromo(null);
    if (isCustomer) {
      apiClearCart().catch(() => {});
    }
  }, [isCustomer]);

  const applyPromo = useCallback((promo: PromoCodeInfo | null) => {
    setAppliedPromo(promo);
  }, []);

  const clearPromo = useCallback(() => {
    setAppliedPromo(null);
  }, []);

  const itemCount = useMemo(
    () => items.reduce((sum, i) => sum + i.quantity, 0),
    [items],
  );

  const subtotal = useMemo(
    () => items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    [items],
  );

  const promoDiscount = useMemo(() => {
    if (!appliedPromo || subtotal <= 0) return 0;
    if (appliedPromo.minSubtotal && subtotal < appliedPromo.minSubtotal) return 0;
    if (appliedPromo.discountType === 'percent') {
      return Number(((subtotal * appliedPromo.discountValue) / 100).toFixed(2));
    }
    if (appliedPromo.discountType === 'fixed') {
      return Number(Math.min(subtotal, appliedPromo.discountValue).toFixed(2));
    }
    return 0;
  }, [appliedPromo, subtotal]);

  const formattedSubtotal = useMemo(
    () => `$${subtotal.toFixed(2)}`,
    [subtotal],
  );

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        addMenuItem,
        removeItem,
        updateQuantity,
        clearCart,
        itemCount,
        subtotal,
        formattedSubtotal,
        appliedPromo,
        applyPromo,
        clearPromo,
        promoDiscount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextType {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
