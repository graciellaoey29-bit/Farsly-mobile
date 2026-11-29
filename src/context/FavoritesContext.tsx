import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  apiGetMenu,
  apiGetFavorites,
  apiAddFavorite,
  apiRemoveFavorite,
} from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import type { MenuItem } from '@/types';

const FAVORITES_KEY = 'farsly_favorites';

interface FavoritesContextType {
  favorites: Set<string>;
  toggleFavorite: (id: string) => void;
  isFavorite: (id: string) => boolean;
  favoriteCount: number;
  getFavoriteItems: () => Promise<MenuItem[]>;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const isCustomer = isAuthenticated && user?.role === 'customer';

  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [loaded, setLoaded] = useState(false);

  // Restore local favorites, then sync with backend if signed in as customer
  useEffect(() => {
    let isMounted = true;

    async function hydrate() {
      try {
        if (isCustomer) {
          const remoteFavs = await apiGetFavorites();
          if (isMounted && Array.isArray(remoteFavs)) {
            const ids = remoteFavs.map((item) => item.id);
            setFavorites(new Set(ids));
            await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(ids)).catch(() => {});
            return;
          }
        }
        const raw = await AsyncStorage.getItem(FAVORITES_KEY);
        if (isMounted && raw) {
          const ids: string[] = JSON.parse(raw);
          setFavorites(new Set(ids));
        }
      } catch {
        // Keep local cache if remote sync fails silently on background hydration
        const raw = await AsyncStorage.getItem(FAVORITES_KEY).catch(() => null);
        if (isMounted && raw) {
          try {
            setFavorites(new Set(JSON.parse(raw) as string[]));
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

  // Persist locally when changed
  useEffect(() => {
    if (loaded) {
      AsyncStorage.setItem(
        FAVORITES_KEY,
        JSON.stringify(Array.from(favorites)),
      ).catch(() => {});
    }
  }, [favorites, loaded]);

  const toggleFavorite = useCallback(
    (id: string) => {
      const currentlyFavorite = favorites.has(id);

      setFavorites((prev) => {
        const next = new Set(prev);
        if (next.has(id)) {
          next.delete(id);
        } else {
          next.add(id);
        }
        return next;
      });

      if (isCustomer) {
        const syncCall = currentlyFavorite ? apiRemoveFavorite(id) : apiAddFavorite(id);
        syncCall.catch(() => {
          // Revert optimistic change if server rejects
          setFavorites((prev) => {
            const next = new Set(prev);
            if (currentlyFavorite) next.add(id);
            else next.delete(id);
            return next;
          });
        });
      }
    },
    [favorites, isCustomer],
  );

  const isFavorite = useCallback(
    (id: string) => favorites.has(id),
    [favorites],
  );

  // Do NOT silently swallow errors so FavoritesScreen can display a retry error state
  const getFavoriteItems = useCallback(async (): Promise<MenuItem[]> => {
    if (isCustomer) {
      const remoteFavs = await apiGetFavorites();
      const ids = remoteFavs.map((item) => item.id);
      setFavorites(new Set(ids));
      return remoteFavs;
    }

    if (favorites.size === 0) return [];
    const items = await apiGetMenu();
    return items.filter((item) => favorites.has(item.id));
  }, [favorites, isCustomer]);

  return (
    <FavoritesContext.Provider
      value={{
        favorites,
        toggleFavorite,
        isFavorite,
        favoriteCount: favorites.size,
        getFavoriteItems,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites(): FavoritesContextType {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
}
