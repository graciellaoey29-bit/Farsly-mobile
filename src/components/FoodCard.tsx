import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Pressable,
  ViewStyle,
  StyleProp,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Feather, Ionicons } from '@expo/vector-icons';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { Colors, Fonts, BorderRadius, Spacing, Shadows } from '@/constants/theme';
import { Badge } from './Badge';
import { IngredientChip } from './IngredientChip';
import { getFoodImage } from '@/utils/imageHelper';
import { useCart } from '@/context/CartContext';
import { useFavorites } from '@/context/FavoritesContext';
import type { MenuItem } from '@/types';

interface FoodCardProps {
  item: MenuItem;
  layout?: 'vertical' | 'horizontal' | 'compact';
  style?: StyleProp<ViewStyle>;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function FoodCard({ item, layout = 'vertical', style }: FoodCardProps) {
  const router = useRouter();
  const { addMenuItem } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();
  const scale = useSharedValue(1);

  const animatedCardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const onPressIn = () => {
    scale.value = withSpring(0.975, { damping: 18, stiffness: 320 });
  };

  const onPressOut = () => {
    scale.value = withSpring(1, { damping: 16, stiffness: 280 });
  };

  const favorite = isFavorite(item.id);
  const imageSource = getFoodImage(item.image, item.id);

  const handleCardPress = () => {
    router.push(`/food/${item.id}`);
  };

  const handleFavoritePress = (e: any) => {
    e.stopPropagation?.();
    toggleFavorite(item.id);
  };

  const handleAddToCart = (e: any) => {
    e.stopPropagation?.();
    addMenuItem(item, 1);
  };

  if (layout === 'compact') {
    // Used in horizontal scrolls on Home Screen (Signature Bowls)
    return (
      <AnimatedPressable
        onPress={handleCardPress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        style={[
          styles.compactCard,
          Shadows.card,
          animatedCardStyle,
          style,
        ]}
      >
        <View style={styles.compactImageContainer}>
          <Image source={imageSource} style={styles.compactImage} resizeMode="cover" />
          {item.badge && (
            <View style={styles.badgeOverlay}>
              <Badge label={item.badge} />
            </View>
          )}
          <Pressable
            onPress={handleFavoritePress}
            hitSlop={10}
            style={styles.favoriteButtonOverlay}
            accessibilityLabel={favorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            <Ionicons
              name={favorite ? 'heart' : 'heart-outline'}
              size={18}
              color={favorite ? Colors.coral : Colors.primary}
            />
          </Pressable>
        </View>

        <View style={styles.compactContent}>
          <View style={styles.ratingRow}>
            <Feather name="star" size={13} color="#D99B43" />
            <Text style={styles.ratingText}>{item.rating.toFixed(1)}</Text>
            <Text style={styles.reviewCountText}>({item.reviewCount})</Text>
          </View>

          <Text style={styles.compactName} numberOfLines={1}>
            {item.name}
          </Text>

          <Text style={styles.compactDescription} numberOfLines={2}>
            {item.description}
          </Text>

          <View style={styles.compactFooter}>
            <Text style={styles.price}>{item.price}</Text>
            <Pressable
              onPress={handleAddToCart}
              style={({ pressed }) => [styles.addBtnSmall, pressed && styles.pressed]}
              hitSlop={6}
            >
              <Feather name="plus" size={16} color={Colors.white} />
            </Pressable>
          </View>
        </View>
      </AnimatedPressable>
    );
  }

  if (layout === 'horizontal') {
    // Horizontal row card (e.g. Popular list on Home Screen)
    return (
      <AnimatedPressable
        onPress={handleCardPress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        style={[
          styles.horizontalCard,
          Shadows.soft,
          animatedCardStyle,
          style,
        ]}
      >
        <Image source={imageSource} style={styles.horizontalImage} resizeMode="cover" />

        <View style={styles.horizontalContent}>
          <View style={styles.horizontalHeader}>
            {item.badge && <Badge label={item.badge} />}
            <Pressable
              onPress={handleFavoritePress}
              hitSlop={10}
              style={styles.favInline}
              accessibilityLabel={favorite ? 'Remove from favorites' : 'Add to favorites'}
            >
              <Ionicons
                name={favorite ? 'heart' : 'heart-outline'}
                size={18}
                color={favorite ? Colors.coral : Colors.primary}
              />
            </Pressable>
          </View>

          <Text style={styles.horizontalName} numberOfLines={1}>
            {item.name}
          </Text>

          <Text style={styles.horizontalDescription} numberOfLines={2}>
            {item.description}
          </Text>

          <View style={styles.horizontalFooter}>
            <View>
              <Text style={styles.price}>{item.price}</Text>
              <Text style={styles.nutritionText}>
                {item.calories} kcal • {item.protein}
              </Text>
            </View>

            <Pressable
              onPress={handleAddToCart}
              style={({ pressed }) => [styles.addBtnSmall, pressed && styles.pressed]}
            >
              <Feather name="plus" size={16} color={Colors.white} />
            </Pressable>
          </View>
        </View>
      </AnimatedPressable>
    );
  }

  // Vertical card (Main Menu Screen)
  return (
    <AnimatedPressable
      onPress={handleCardPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      style={[
        styles.verticalCard,
        Shadows.card,
        animatedCardStyle,
        style,
      ]}
    >
      <View style={styles.verticalImageContainer}>
        <Image source={imageSource} style={styles.verticalImage} resizeMode="cover" />

        {item.badge && (
          <View style={styles.badgeOverlay}>
            <Badge label={item.badge} />
          </View>
        )}

        <Pressable
          onPress={handleFavoritePress}
          hitSlop={10}
          style={styles.favoriteButtonOverlay}
          accessibilityLabel={favorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          <Ionicons
            name={favorite ? 'heart' : 'heart-outline'}
            size={20}
            color={favorite ? Colors.coral : Colors.primary}
          />
        </Pressable>
      </View>

      <View style={styles.verticalContent}>
        <View style={styles.metaRow}>
          <View style={styles.ratingRow}>
            <Feather name="star" size={14} color="#D99B43" />
            <Text style={styles.ratingText}>{item.rating.toFixed(1)}</Text>
            <Text style={styles.reviewCountText}>({item.reviewCount} reviews)</Text>
          </View>
          <Text style={styles.categoryTag}>{item.category}</Text>
        </View>

        <Text style={styles.verticalName}>{item.name}</Text>

        <Text style={styles.verticalDescription} numberOfLines={2}>
          {item.description}
        </Text>

        {item.ingredients && item.ingredients.length > 0 && (
          <View style={styles.ingredientChipsRow}>
            {item.ingredients.slice(0, 4).map((ing, idx) => (
              <IngredientChip key={idx} label={ing} />
            ))}
          </View>
        )}

        <View style={styles.verticalFooter}>
          <View>
            <Text style={styles.price}>{item.price}</Text>
            <Text style={styles.nutritionText}>
              {item.calories} kcal • {item.protein} protein
            </Text>
          </View>

          <Pressable
            onPress={handleAddToCart}
            hitSlop={8}
            style={({ pressed }) => [
              styles.addToCartButton,
              pressed && styles.pressed,
            ]}
          >
            <Feather name="shopping-bag" size={15} color={Colors.white} />
            <Text style={styles.addToCartText}>Add</Text>
          </Pressable>
        </View>
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
  // Compact Card styles (Home horizontal scroll)
  compactCard: {
    width: 210,
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    marginRight: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  compactImageContainer: {
    width: '100%',
    height: 135,
    position: 'relative',
    backgroundColor: Colors.beige,
  },
  compactImage: {
    width: '100%',
    height: '100%',
  },
  compactContent: {
    padding: Spacing.md,
  },
  compactName: {
    fontFamily: Fonts.heading,
    fontSize: 16,
    color: Colors.primary,
    marginTop: 2,
    marginBottom: 4,
  },
  compactDescription: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.secondary,
    lineHeight: 16,
    marginBottom: Spacing.sm,
  },
  compactFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },

  // Horizontal Card styles (Home popular list)
  horizontalCard: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  horizontalImage: {
    width: 110,
    height: '100%',
    backgroundColor: Colors.beige,
  },
  horizontalContent: {
    flex: 1,
    padding: Spacing.md,
    justifyContent: 'space-between',
  },
  horizontalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  favInline: {
    marginLeft: 'auto',
  },
  horizontalName: {
    fontFamily: Fonts.heading,
    fontSize: 16,
    color: Colors.primary,
    marginBottom: 2,
  },
  horizontalDescription: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.secondary,
    lineHeight: 16,
    marginBottom: 6,
  },
  horizontalFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  // Vertical Card styles (Menu page)
  verticalCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  verticalImageContainer: {
    width: '100%',
    height: 190,
    position: 'relative',
    backgroundColor: Colors.beige,
  },
  verticalImage: {
    width: '100%',
    height: '100%',
  },
  badgeOverlay: {
    position: 'absolute',
    top: 12,
    left: 12,
  },
  favoriteButtonOverlay: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.soft,
  },
  verticalContent: {
    padding: Spacing.lg,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 12,
    color: Colors.primary,
  },
  reviewCountText: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.secondary,
  },
  categoryTag: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 11,
    color: Colors.secondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  verticalName: {
    fontFamily: Fonts.heading,
    fontSize: 20,
    color: Colors.primary,
    marginBottom: 6,
  },
  verticalDescription: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.secondary,
    lineHeight: 19,
    marginBottom: Spacing.md,
  },
  ingredientChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: Spacing.sm,
  },
  verticalFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.borderLight,
  },
  price: {
    fontFamily: Fonts.bodyBold,
    fontSize: 18,
    color: Colors.coral,
  },
  nutritionText: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 1,
  },
  addBtnSmall: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.coral,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.soft,
  },
  addToCartButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.coral,
    paddingVertical: 9,
    paddingHorizontal: 18,
    borderRadius: BorderRadius.pill,
    ...Shadows.soft,
  },
  addToCartText: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 13,
    color: Colors.white,
  },
});
