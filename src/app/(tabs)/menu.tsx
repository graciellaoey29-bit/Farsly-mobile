import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Pressable,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { Colors, Fonts, Spacing, BorderRadius } from '@/constants/theme';
import { FoodCard } from '@/components/FoodCard';
import { FoodCardSkeleton } from '@/components/SkeletonLoader';
import { SearchBar } from '@/components/SearchBar';
import { EmptyState } from '@/components/EmptyState';
import { apiGetMenu, getBaseUrl } from '@/services/api';
import type { MenuItem, CategoryFilter } from '@/types';

const CATEGORIES: CategoryFilter[] = ['All', 'Poke', 'Salads', 'Wraps', 'Seasonal', 'Drinks'];

export default function MenuScreen() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMenu = useCallback(async () => {
    try {
      setError(null);
      const data = await apiGetMenu();
      if (Array.isArray(data)) {
        setMenuItems(data);
      } else {
        setMenuItems([]);
      }
    } catch (err: any) {
      setError(err.message || 'Unable to load menu items from the Farsly server.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchMenu();
  }, [fetchMenu]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchMenu();
  };

  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      // Category match
      const categoryMatch =
        selectedCategory === 'All' ||
        item.category.toLowerCase() === selectedCategory.toLowerCase();

      // Search match
      const query = searchQuery.trim().toLowerCase();
      if (!query) return categoryMatch;

      const nameMatch = item.name.toLowerCase().includes(query);
      const descMatch = item.description.toLowerCase().includes(query);
      const ingredientMatch = item.ingredients?.some((ing) =>
        ing.toLowerCase().includes(query),
      );

      return categoryMatch && (nameMatch || descMatch || ingredientMatch);
    });
  }, [menuItems, selectedCategory, searchQuery]);

  return (
    <View style={styles.container}>
      {/* Search Header */}
      <View style={styles.headerArea}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>Our Menu</Text>
          <Text style={styles.itemCountBadge}>
            {filteredItems.length} {filteredItems.length === 1 ? 'item' : 'items'}
          </Text>
        </View>

        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search bowls, salads, ingredients..."
        />
      </View>

      {/* Category Filter Pills */}
      <View style={styles.categoriesContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesList}
        >
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <Pressable
                key={cat}
                onPress={() => setSelectedCategory(cat)}
                style={[
                  styles.categoryPill,
                  isActive && styles.categoryPillActive,
                ]}
              >
                <Text
                  style={[
                    styles.categoryPillText,
                    isActive && styles.categoryPillTextActive,
                  ]}
                >
                  {cat}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Product Listing */}
      {loading ? (
        <ScrollView
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        >
          <FoodCardSkeleton layout="vertical" />
          <FoodCardSkeleton layout="vertical" />
          <FoodCardSkeleton layout="vertical" />
        </ScrollView>
      ) : error ? (
        <EmptyState
          icon="wifi-off"
          variant="error"
          title="Could Not Load Menu"
          description={`${error}\n(Connected to: ${getBaseUrl()})`}
          actionTitle="Retry Loading Menu"
          onAction={() => {
            setLoading(true);
            fetchMenu();
          }}
        />
      ) : filteredItems.length === 0 ? (
        <EmptyState
          icon="search"
          title="No Items Found"
          description={
            searchQuery
              ? `No bowls or meals match "${searchQuery}". Try a different keyword or category.`
              : `No items available in category "${selectedCategory}".`
          }
          actionTitle="Reset Filters"
          onAction={() => {
            setSearchQuery('');
            setSelectedCategory('All');
          }}
        />
      ) : (
        <FlatList
          data={filteredItems}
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
  headerArea: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  title: {
    fontFamily: Fonts.heading,
    fontSize: 26,
    color: Colors.primary,
  },
  itemCountBadge: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 12,
    color: Colors.secondary,
  },
  categoriesContainer: {
    paddingVertical: Spacing.xs,
  },
  categoriesList: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.xs,
    gap: Spacing.xs,
  },
  categoryPill: {
    minHeight: 38,
    justifyContent: 'center',
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: BorderRadius.pill,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
    marginRight: 6,
  },
  categoryPillActive: {
    backgroundColor: Colors.coral,
    borderColor: Colors.coral,
  },
  categoryPillText: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 13,
    color: Colors.primary,
  },
  categoryPillTextActive: {
    color: Colors.white,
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
    padding: Spacing.xl,
  },
  loadingText: {
    fontFamily: Fonts.body,
    fontSize: 14,
    color: Colors.secondary,
    marginTop: Spacing.md,
  },
});
