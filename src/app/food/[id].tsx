import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  Pressable,
  Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Feather, Ionicons } from '@expo/vector-icons';
import { Colors, Fonts, Spacing, BorderRadius, Shadows } from '@/constants/theme';
import { Badge } from '@/components/Badge';
import { IngredientChip } from '@/components/IngredientChip';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { FoodDetailSkeleton } from '@/components/SkeletonLoader';
import { apiGetMenuItem } from '@/services/api';
import { useCart } from '@/context/CartContext';
import { useFavorites } from '@/context/FavoritesContext';
import { getFoodImage } from '@/utils/imageHelper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { MenuItem } from '@/types';

export default function FoodDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { addItem } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();

  const [item, setItem] = useState<MenuItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [addedNotice, setAddedNotice] = useState(false);

  useEffect(() => {
    async function loadItem() {
      if (!id) return;
      try {
        setLoading(true);
        setError(null);
        const data = await apiGetMenuItem(id);
        setItem(data);
      } catch (err: any) {
        setError(err.message || 'Item details could not be loaded');
      } finally {
        setLoading(false);
      }
    }
    loadItem();
  }, [id]);

  if (loading) {
    return <FoodDetailSkeleton />;
  }

  if (error || !item) {
    return (
      <View style={styles.container}>
        <EmptyState
          icon="wifi-off"
          variant="error"
          title="Item Unavailable"
          description={error || 'We could not find the meal you were looking for.'}
          actionTitle="Back to Menu"
          onAction={() => router.back()}
        />
      </View>
    );
  }

  const numericPrice = parseFloat(item.price.replace(/[^0-9.]/g, '')) || 0;
  const totalPriceFormatted = `$${(numericPrice * quantity).toFixed(2)}`;
  const favorite = isFavorite(item.id);
  const imageSource = getFoodImage(item.image, item.id);

  const handleAddToCart = () => {
    addItem({
      menuItemId: item.id,
      name: item.name,
      price: numericPrice,
      priceFormatted: item.price,
      quantity,
      image: item.image,
    });
    setAddedNotice(true);
    setTimeout(() => setAddedNotice(false), 2200);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Large Food Hero Image */}
        <View style={styles.imageContainer}>
          <Image source={imageSource} style={styles.image} resizeMode="cover" />

          {/* Top Overlays */}
          <View
            style={[
              styles.topOverlayRow,
              { top: insets.top + (Platform.OS === 'ios' ? 8 : 14) },
            ]}
          >
            <Pressable
              onPress={() => router.back()}
              style={({ pressed }) => [
                styles.iconCircle,
                Shadows.soft,
                pressed && styles.pressed,
              ]}
              hitSlop={10}
            >
              <Feather name="arrow-left" size={20} color={Colors.primary} />
            </Pressable>

            <Pressable
              onPress={() => toggleFavorite(item.id)}
              style={({ pressed }) => [
                styles.iconCircle,
                Shadows.soft,
                pressed && styles.pressed,
              ]}
              hitSlop={10}
              accessibilityLabel={favorite ? 'Remove from favorites' : 'Add to favorites'}
            >
              <Ionicons
                name={favorite ? 'heart' : 'heart-outline'}
                size={21}
                color={favorite ? Colors.coral : Colors.primary}
              />
            </Pressable>
          </View>
        </View>

        {/* Product Details Content */}
        <View style={styles.contentCard}>
          {/* Badge & Category */}
          <View style={styles.badgeRow}>
            {item.badge && <Badge label={item.badge} />}
            <Text style={styles.categoryText}>{item.category}</Text>
          </View>

          {/* Title & Price */}
          <Text style={styles.title}>{item.name}</Text>
          <Text style={styles.price}>{item.price}</Text>

          {/* Rating & Reviews */}
          <View style={styles.ratingSection}>
            <View style={styles.stars}>
              {[...Array(5)].map((_, i) => (
                <Feather
                  key={i}
                  name="star"
                  size={15}
                  color={i < Math.floor(item.rating) ? '#D99B43' : Colors.border}
                  fill={i < Math.floor(item.rating) ? '#D99B43' : 'none'}
                  style={{ marginRight: 2 }}
                />
              ))}
            </View>
            <Text style={styles.ratingNumber}>{item.rating.toFixed(1)}</Text>
            <Text style={styles.ratingCount}>({item.reviewCount} customer reviews)</Text>
          </View>

          {/* Divider */}
          <View style={styles.divider} />

          {/* Description */}
          <Text style={styles.sectionHeading}>About this bowl</Text>
          <Text style={styles.description}>{item.description}</Text>

          {/* Ingredients Section */}
          {item.ingredients && item.ingredients.length > 0 && (
            <View style={styles.ingredientsSection}>
              <Text style={styles.sectionHeading}>Fresh Ingredients</Text>
              <View style={styles.chipsRow}>
                {item.ingredients.map((ing, i) => (
                  <IngredientChip key={i} label={ing} size="md" />
                ))}
              </View>
            </View>
          )}

          {/* Nutrition Section */}
          <View style={styles.nutritionSection}>
            <Text style={styles.sectionHeading}>Nutritional Information</Text>
            <View style={styles.nutritionGrid}>
              <View style={styles.nutritionItem}>
                <Text style={styles.nutritionValue}>{item.calories}</Text>
                <Text style={styles.nutritionLabel}>Calories (kcal)</Text>
              </View>
              <View style={styles.nutritionDivider} />
              <View style={styles.nutritionItem}>
                <Text style={styles.nutritionValue}>{item.protein}</Text>
                <Text style={styles.nutritionLabel}>Protein</Text>
              </View>
              <View style={styles.nutritionDivider} />
              <View style={styles.nutritionItem}>
                <Text style={styles.nutritionValue}>100%</Text>
                <Text style={styles.nutritionLabel}>Organic</Text>
              </View>
            </View>
          </View>

          {/* Chef Note */}
          <View style={styles.chefCard}>
            <Feather name="info" size={18} color={Colors.primary} style={{ marginRight: 10 }} />
            <Text style={styles.chefCardText}>
              All meals are prepared to order in our dedicated scratch kitchen using local produce.
            </Text>
          </View>

          <View style={{ height: 110 }} />
        </View>
      </ScrollView>

      {/* Floating Added Notice Banner */}
      {addedNotice && (
        <View style={[styles.addedNotice, Shadows.floating]}>
          <Feather name="check-circle" size={18} color={Colors.white} />
          <Text style={styles.addedNoticeText}>
            Added {quantity}x {item.name} to cart
          </Text>
        </View>
      )}

      {/* Fixed Bottom Action Bar */}
      <View
        style={[
          styles.bottomBar,
          Shadows.floating,
          { paddingBottom: Math.max(insets.bottom, 12) },
        ]}
      >
        {/* Quantity Selector */}
        <View style={styles.quantityContainer}>
          <Pressable
            onPress={() => setQuantity((q) => Math.max(1, q - 1))}
            style={({ pressed }) => [
              styles.quantityBtn,
              quantity <= 1 && styles.quantityBtnDisabled,
              pressed && styles.pressed,
            ]}
            hitSlop={8}
          >
            <Feather
              name="minus"
              size={18}
              color={quantity <= 1 ? Colors.textLight : Colors.primary}
            />
          </Pressable>
          <Text style={styles.quantityText}>{quantity}</Text>
          <Pressable
            onPress={() => setQuantity((q) => q + 1)}
            style={({ pressed }) => [styles.quantityBtn, pressed && styles.pressed]}
            hitSlop={8}
          >
            <Feather name="plus" size={18} color={Colors.primary} />
          </Pressable>
        </View>

        {/* Add to Cart CTA */}
        <Pressable
          onPress={handleAddToCart}
          style={({ pressed }) => [styles.addToCartCta, pressed && styles.pressed]}
        >
          <Feather name="shopping-bag" size={18} color={Colors.white} />
          <Text style={styles.addToCartCtaText}>Add to Cart • {totalPriceFormatted}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  imageContainer: {
    width: '100%',
    height: 330,
    backgroundColor: Colors.beige,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  topOverlayRow: {
    position: 'absolute',
    left: Spacing.lg,
    right: Spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentCard: {
    backgroundColor: Colors.background,
    marginTop: -28,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  categoryText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 12,
    color: Colors.secondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  title: {
    fontFamily: Fonts.heading,
    fontSize: 28,
    color: Colors.primary,
    lineHeight: 34,
    marginBottom: 6,
  },
  price: {
    fontFamily: Fonts.bodyBold,
    fontSize: 24,
    color: Colors.coral,
    marginBottom: Spacing.sm,
  },
  ratingSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  stars: {
    flexDirection: 'row',
    marginRight: 6,
  },
  ratingNumber: {
    fontFamily: Fonts.bodyBold,
    fontSize: 13,
    color: Colors.primary,
    marginRight: 4,
  },
  ratingCount: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.secondary,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginBottom: Spacing.lg,
  },
  sectionHeading: {
    fontFamily: Fonts.heading,
    fontSize: 18,
    color: Colors.primary,
    marginBottom: Spacing.sm,
  },
  description: {
    fontFamily: Fonts.body,
    fontSize: 14,
    color: Colors.primary,
    lineHeight: 22,
    marginBottom: Spacing.xl,
    opacity: 0.9,
  },
  ingredientsSection: {
    marginBottom: Spacing.xl,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  nutritionSection: {
    marginBottom: Spacing.xl,
  },
  nutritionGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    ...Shadows.soft,
  },
  nutritionItem: {
    flex: 1,
    alignItems: 'center',
  },
  nutritionValue: {
    fontFamily: Fonts.heading,
    fontSize: 18,
    color: Colors.primary,
  },
  nutritionLabel: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.secondary,
    marginTop: 2,
  },
  nutritionDivider: {
    width: 1,
    height: 30,
    backgroundColor: Colors.border,
  },
  chefCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.beige,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.lg,
  },
  chefCardText: {
    flex: 1,
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.primary,
    lineHeight: 17,
  },
  addedNotice: {
    position: 'absolute',
    top: 60,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: BorderRadius.pill,
    zIndex: 99,
  },
  addedNoticeText: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 13,
    color: Colors.white,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    gap: Spacing.md,
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.beige,
    borderRadius: BorderRadius.pill,
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  quantityBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityBtnDisabled: {
    opacity: 0.4,
  },
  quantityText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 15,
    color: Colors.primary,
    minWidth: 26,
    textAlign: 'center',
  },
  addToCartCta: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.coral,
    paddingVertical: 14,
    borderRadius: BorderRadius.pill,
    ...Shadows.soft,
  },
  addToCartCtaText: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 15,
    color: Colors.white,
  },
  pressed: {
    opacity: 0.85,
  },
});
