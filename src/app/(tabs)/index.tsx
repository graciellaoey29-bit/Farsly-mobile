import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  StyleSheet,
  Pressable,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { Colors, Fonts, Spacing, BorderRadius, Shadows } from '@/constants/theme';
import { Button } from '@/components/Button';
import { FoodCard } from '@/components/FoodCard';
import { FoodCardSkeleton } from '@/components/SkeletonLoader';
import { EmptyState } from '@/components/EmptyState';
import { HERO_IMAGE, FARM_IMAGE } from '@/utils/imageHelper';
import { apiGetMenu } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import type { MenuItem } from '@/types';

export default function HomeScreen() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();

  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMenu = useCallback(async () => {
    try {
      setError(null);
      const items = await apiGetMenu();
      setMenuItems(items);
    } catch (err: any) {
      setError(err.message || 'Failed to load menu');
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

  // Personalized Greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    let timeGreeting = 'Good morning';
    if (hour >= 12 && hour < 17) {
      timeGreeting = 'Good afternoon';
    } else if (hour >= 17) {
      timeGreeting = 'Good evening';
    }

    if (isAuthenticated && user?.name) {
      const firstName = user.name.split(' ')[0];
      return `${timeGreeting}, ${firstName}`;
    }
    return `${timeGreeting}`;
  };

  // Filter sections
  const signatureBowls = menuItems.filter(
    (i) => i.category === 'Poke' || i.badge === 'POPULAR',
  );

  const popularMeals = menuItems.filter(
    (i) => i.rating >= 4.8 || i.badge === 'POPULAR',
  ).slice(0, 4);

  const seasonalPicks = menuItems.filter(
    (i) => i.category === 'Seasonal' || i.badge === 'SEASONAL' || i.badge === 'NEW',
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={Colors.coral}
          colors={[Colors.coral]}
        />
      }
    >
      {/* 1. Greeting Section */}
      <View style={styles.greetingSection}>
        <Text style={styles.greetingSubtitle}>WELCOME TO FARSLY</Text>
        <Text style={styles.greetingTitle}>{getGreeting()}</Text>
        <Text style={styles.greetingDate}>
          {new Date().toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'short',
            day: 'numeric',
          })}
        </Text>
      </View>

      {/* 2. Hero Section */}
      <View style={[styles.heroCard, Shadows.card]}>
        <Image source={HERO_IMAGE} style={styles.heroImage} resizeMode="cover" />
        <View style={styles.heroOverlay} />
        <View style={styles.heroContent}>
          <Text style={styles.heroBadge}>ORGANIC & ARTISANAL</Text>
          <Text style={styles.heroHeadline}>Freshly made.{'\n'}Thoughtfully yours.</Text>
          <Text style={styles.heroDescription}>
            Nourishing bowls crafted with locally sourced organic ingredients, prepared fresh daily.
          </Text>
          <View style={styles.heroActions}>
            <Button
              title="Explore Menu"
              onPress={() => router.push('/(tabs)/menu')}
              variant="primary"
              size="md"
            />
            <Button
              title="Build Bowl"
              onPress={() => router.push('/build-bowl')}
              variant="secondary"
              size="md"
            />
          </View>
        </View>
      </View>

      {/* 3. Ask Farrel AI Meal Assistant Banner */}
      <Pressable
        onPress={() => router.push('/farrel')}
        style={({ pressed }) => [styles.promoBanner, Shadows.soft, pressed && styles.pressed]}
      >
        <View style={[styles.promoIconCircle, { backgroundColor: Colors.primary }]}>
          <Feather name="message-circle" size={18} color={Colors.coral} />
        </View>
        <View style={styles.promoTextContainer}>
          <Text style={styles.promoTitle}>Ask Farrel • AI Meal Concierge</Text>
          <Text style={styles.promoSubtitle}>Get personalized bowl picks or tap Surprise Me!</Text>
        </View>
        <Feather name="arrow-right" size={18} color={Colors.coral} />
      </Pressable>

      {/* 3b. Promotional Banner */}
      <Pressable
        onPress={() => router.push('/(tabs)/menu')}
        style={({ pressed }) => [styles.promoBanner, Shadows.soft, pressed && styles.pressed]}
      >
        <View style={styles.promoIconCircle}>
          <Feather name="truck" size={18} color={Colors.white} />
        </View>
        <View style={styles.promoTextContainer}>
          <Text style={styles.promoTitle}>Free Delivery Promotion</Text>
          <Text style={styles.promoSubtitle}>Automatically applied on orders over $30</Text>
        </View>
        <Feather name="arrow-right" size={18} color={Colors.coral} />
      </Pressable>

      {/* 4. Featured Signature Bowls */}
      <View style={styles.sectionHeader}>
        <View>
          <Text style={styles.sectionTitle}>Signature Bowls</Text>
          <Text style={styles.sectionSubtitle}>Chef-crafted favorites, balanced & flavorful</Text>
        </View>
        <Pressable onPress={() => router.push('/(tabs)/menu')} hitSlop={10}>
          <Text style={styles.viewAllText}>View All</Text>
        </Pressable>
      </View>

      {loading ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalScrollContent}
        >
          <FoodCardSkeleton layout="compact" />
          <FoodCardSkeleton layout="compact" />
        </ScrollView>
      ) : error ? (
        <EmptyState
          icon="wifi-off"
          variant="error"
          title="Could Not Load Menu"
          description={error}
          actionTitle="Retry"
          onAction={() => {
            setLoading(true);
            fetchMenu();
          }}
        />
      ) : signatureBowls.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalScrollContent}
        >
          {signatureBowls.map((item) => (
            <FoodCard key={item.id} item={item} layout="compact" />
          ))}
        </ScrollView>
      ) : (
        <Text style={styles.emptyNotice}>No signature bowls available</Text>
      )}

      {/* 5. Custom Bowl Builder Teaser */}
      <Pressable
        onPress={() => router.push('/build-bowl')}
        style={({ pressed }) => [
          styles.customBowlTeaser,
          Shadows.soft,
          pressed && styles.pressed,
        ]}
      >
        <View style={styles.customBowlContent}>
          <View style={styles.customBowlBadge}>
            <Text style={styles.customBowlBadgeText}>CUSTOM EXPERIENCE</Text>
          </View>
          <Text style={styles.customBowlTitle}>Build Your Own Bowl</Text>
          <Text style={styles.customBowlDesc}>
            Choose your base, protein, farm veggies, crisp toppings, and artisan dressing.
          </Text>
          <View style={styles.customBowlCta}>
            <Text style={styles.customBowlCtaText}>Start Customizing</Text>
            <Feather name="arrow-right" size={16} color={Colors.coral} />
          </View>
        </View>
        <Image source={FARM_IMAGE} style={styles.customBowlImage} resizeMode="cover" />
      </Pressable>

      {/* 6. Popular This Week */}
      <View style={styles.sectionHeader}>
        <View>
          <Text style={styles.sectionTitle}>Popular This Week</Text>
          <Text style={styles.sectionSubtitle}>Most loved by our community</Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.popularList}>
          <FoodCardSkeleton layout="horizontal" />
          <FoodCardSkeleton layout="horizontal" />
          <FoodCardSkeleton layout="horizontal" />
        </View>
      ) : error ? null : (
        <View style={styles.popularList}>
          {popularMeals.map((item) => (
            <FoodCard key={item.id} item={item} layout="horizontal" />
          ))}
        </View>
      )}

      {/* 7. Seasonal Recommendations */}
      {seasonalPicks.length > 0 && (
        <>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Seasonal Recommendations</Text>
              <Text style={styles.sectionSubtitle}>Fresh harvest arrivals this month</Text>
            </View>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalScrollContent}
          >
            {seasonalPicks.map((item) => (
              <FoodCard key={item.id} item={item} layout="compact" />
            ))}
          </ScrollView>
        </>
      )}

      {/* 8. Farsly Club Promotion Card */}
      <Pressable
        onPress={() => router.push('/farsly-club')}
        style={({ pressed }) => [
          styles.clubCard,
          Shadows.card,
          pressed && styles.pressed,
        ]}
      >
        <View style={styles.clubHeader}>
          <View style={styles.clubTag}>
            <Feather name="award" size={14} color={Colors.coral} />
            <Text style={styles.clubTagText}>MEMBERSHIP</Text>
          </View>
        </View>
        <Text style={styles.clubTitle}>Join the Farsly Club</Text>
        <Text style={styles.clubDescription}>
          Earn rewards with every bowl. Enjoy exclusive discounts, free delivery perks, and early access to seasonal menus.
        </Text>
        <View style={styles.clubFooter}>
          <View style={styles.clubPerkRow}>
            <View style={styles.clubPerk}>
              <Text style={styles.clubPerkVal}>10%</Text>
              <Text style={styles.clubPerkLbl}>Member Discount</Text>
            </View>
            <View style={styles.clubPerkDivider} />
            <View style={styles.clubPerk}>
              <Text style={styles.clubPerkVal}>Free</Text>
              <Text style={styles.clubPerkLbl}>Seasonal Gifts</Text>
            </View>
            <View style={styles.clubPerkDivider} />
            <View style={styles.clubPerk}>
              <Text style={styles.clubPerkVal}>1 pt</Text>
              <Text style={styles.clubPerkLbl}>Per $1 Spent</Text>
            </View>
          </View>
          <Button
            title="Explore Club Benefits"
            onPress={() => router.push('/farsly-club')}
            variant="primary"
            size="md"
            style={styles.clubButton}
          />
        </View>
      </Pressable>

      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
  },
  greetingSection: {
    marginBottom: Spacing.lg,
  },
  greetingSubtitle: {
    fontFamily: Fonts.bodyBold,
    fontSize: 10,
    color: Colors.secondary,
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  greetingTitle: {
    fontFamily: Fonts.heading,
    fontSize: 26,
    color: Colors.primary,
  },
  greetingDate: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },
  heroCard: {
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    backgroundColor: Colors.primary,
    marginBottom: Spacing.xl,
    position: 'relative',
    minHeight: 330,
  },
  heroImage: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
  },
  heroOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(32, 55, 47, 0.72)',
  },
  heroContent: {
    padding: Spacing.xl,
    justifyContent: 'flex-end',
    minHeight: 330,
  },
  heroBadge: {
    fontFamily: Fonts.bodyBold,
    fontSize: 10,
    color: Colors.coral,
    letterSpacing: 1.2,
    marginBottom: Spacing.sm,
  },
  heroHeadline: {
    fontFamily: Fonts.heading,
    fontSize: 28,
    color: Colors.white,
    lineHeight: 34,
    marginBottom: Spacing.sm,
  },
  heroDescription: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.85)',
    lineHeight: 19,
    marginBottom: Spacing.lg,
    maxWidth: 290,
  },
  heroActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  promoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  promoIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.coral,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  promoTextContainer: {
    flex: 1,
  },
  promoTitle: {
    fontFamily: Fonts.bodyBold,
    fontSize: 13,
    color: Colors.primary,
  },
  promoSubtitle: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.secondary,
    marginTop: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontFamily: Fonts.heading,
    fontSize: 20,
    color: Colors.primary,
  },
  sectionSubtitle: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.secondary,
    marginTop: 2,
  },
  viewAllText: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 13,
    color: Colors.coral,
  },
  horizontalScrollContent: {
    paddingRight: Spacing.lg,
    paddingBottom: Spacing.md,
    marginBottom: Spacing.lg,
  },
  loadingContainer: {
    paddingVertical: Spacing.xl,
    alignItems: 'center',
  },
  emptyNotice: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.secondary,
    paddingVertical: Spacing.lg,
  },
  customBowlTeaser: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    marginBottom: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  customBowlContent: {
    flex: 1,
    padding: Spacing.lg,
    justifyContent: 'space-between',
  },
  customBowlBadge: {
    backgroundColor: Colors.beige,
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.sm,
    marginBottom: 6,
  },
  customBowlBadgeText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 9,
    color: Colors.primary,
    letterSpacing: 0.8,
  },
  customBowlTitle: {
    fontFamily: Fonts.heading,
    fontSize: 18,
    color: Colors.primary,
    marginBottom: 4,
  },
  customBowlDesc: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.secondary,
    lineHeight: 17,
    marginBottom: Spacing.md,
  },
  customBowlCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  customBowlCtaText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 13,
    color: Colors.coral,
  },
  customBowlImage: {
    width: 125,
    height: '100%',
    minHeight: 160,
  },
  popularList: {
    marginBottom: Spacing.lg,
  },
  clubCard: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    marginBottom: Spacing.xl,
  },
  clubHeader: {
    marginBottom: Spacing.sm,
  },
  clubTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  clubTagText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 10,
    color: Colors.coral,
    letterSpacing: 1.2,
  },
  clubTitle: {
    fontFamily: Fonts.heading,
    fontSize: 22,
    color: Colors.white,
    marginBottom: 6,
  },
  clubDescription: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.85)',
    lineHeight: 19,
    marginBottom: Spacing.lg,
  },
  clubFooter: {
    gap: Spacing.md,
  },
  clubPerkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
  },
  clubPerk: {
    flex: 1,
    alignItems: 'center',
  },
  clubPerkVal: {
    fontFamily: Fonts.heading,
    fontSize: 16,
    color: Colors.white,
  },
  clubPerkLbl: {
    fontFamily: Fonts.body,
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: 2,
    textAlign: 'center',
  },
  clubPerkDivider: {
    width: 1,
    height: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  clubButton: {
    width: '100%',
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  bottomSpacer: {
    height: 30,
  },
});
