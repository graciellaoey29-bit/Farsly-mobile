import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  ScrollView,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors, Fonts, Spacing } from '@/constants/theme';
import { FoodCard } from '@/components/FoodCard';
import { FoodCardSkeleton } from '@/components/SkeletonLoader';
import { EmptyState } from '@/components/EmptyState';
import { useFavorites } from '@/context/FavoritesContext';
import type { MenuItem } from '@/types';

export default function FavoritesScreen() {
  const router = useRouter();
  const { favorites, favoriteCount, getFavoriteItems } = useFavorites();

  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadFavorites = useCallback(async () => {
    try {
      setError(null);
      const favList = await getFavoriteItems();
      setItems(favList);
    } catch (err: any) {
      setError(err.message || 'Unable to load your saved favorites');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [getFavoriteItems]);

  useEffect(() => {
    loadFavorites();
  }, [favorites, loadFavorites]);

  const onRefresh = () => {
    setRefreshing(true);
    loadFavorites();
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Favorites</Text>
        <Text style={styles.subtitle}>
          {favoriteCount} {favoriteCount === 1 ? 'saved meal' : 'saved meals'}
        </Text>
      </View>

      {loading ? (
        <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          <FoodCardSkeleton layout="vertical" />
          <FoodCardSkeleton layout="vertical" />
        </ScrollView>
      ) : error ? (
        <EmptyState
          icon="wifi-off"
          variant="error"
          title="Could Not Load Favorites"
          description={error}
          actionTitle="Retry"
          onAction={() => {
            setLoading(true);
            loadFavorites();
          }}
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon="heart"
          title="No Favorites Saved"
          description="Tap the heart icon on any bowl, salad, or drink to save your go-to meals here."
          actionTitle="Explore Our Menu"
          onAction={() => router.push('/(tabs)/menu')}
        />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <FoodCard item={item} layout="vertical" />}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={Colors.coral}
              colors={[Colors.coral]}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  title: {
    fontFamily: Fonts.heading,
    fontSize: 26,
    color: Colors.primary,
  },
  subtitle: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.secondary,
    marginTop: 2,
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
