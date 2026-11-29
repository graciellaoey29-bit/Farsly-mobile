import React, { useEffect } from 'react';
import { View, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { Colors, BorderRadius, Spacing, Shadows } from '@/constants/theme';

interface SkeletonBoxProps {
  width?: number | `${number}%`;
  height: number;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * Animated organic cream/beige shimmer placeholder powered by Reanimated.
 */
export function SkeletonBox({
  width = '100%',
  height,
  borderRadius = BorderRadius.md,
  style,
}: SkeletonBoxProps) {
  const opacity = useSharedValue(0.45);

  useEffect(() => {
    opacity.value = withRepeat(
      withTiming(0.9, { duration: 850, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
  }, [opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        styles.box,
        { width, height, borderRadius },
        animatedStyle,
        style,
      ]}
    />
  );
}

interface FoodCardSkeletonProps {
  layout?: 'compact' | 'horizontal' | 'vertical';
}

export function FoodCardSkeleton({ layout = 'vertical' }: FoodCardSkeletonProps) {
  if (layout === 'compact') {
    return (
      <View style={[styles.compactCard, Shadows.soft]}>
        <SkeletonBox height={135} borderRadius={0} />
        <View style={styles.compactBody}>
          <SkeletonBox width="45%" height={12} borderRadius={BorderRadius.sm} />
          <SkeletonBox width="85%" height={16} style={{ marginTop: 8 }} />
          <SkeletonBox width="100%" height={12} style={{ marginTop: 8 }} />
          <SkeletonBox width="70%" height={12} style={{ marginTop: 4 }} />
          <View style={styles.rowBetween}>
            <SkeletonBox width={54} height={18} />
            <SkeletonBox width={34} height={34} borderRadius={BorderRadius.pill} />
          </View>
        </View>
      </View>
    );
  }

  if (layout === 'horizontal') {
    return (
      <View style={[styles.horizontalCard, Shadows.soft]}>
        <SkeletonBox width={96} height={96} borderRadius={BorderRadius.lg} />
        <View style={styles.horizontalBody}>
          <SkeletonBox width="35%" height={12} />
          <SkeletonBox width="80%" height={16} style={{ marginTop: 8 }} />
          <SkeletonBox width="95%" height={12} style={{ marginTop: 6 }} />
          <View style={[styles.rowBetween, { marginTop: 12 }]}>
            <SkeletonBox width={56} height={16} />
            <SkeletonBox width={34} height={34} borderRadius={BorderRadius.pill} />
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.verticalCard, Shadows.soft]}>
      <SkeletonBox height={180} borderRadius={0} />
      <View style={styles.verticalBody}>
        <View style={styles.rowBetween}>
          <SkeletonBox width="30%" height={12} />
          <SkeletonBox width={48} height={14} />
        </View>
        <SkeletonBox width="72%" height={20} style={{ marginTop: 10 }} />
        <SkeletonBox width="100%" height={13} style={{ marginTop: 8 }} />
        <SkeletonBox width="82%" height={13} style={{ marginTop: 4 }} />
        <View style={[styles.rowBetween, { marginTop: 14 }]}>
          <SkeletonBox width={70} height={22} />
          <SkeletonBox width={92} height={36} borderRadius={BorderRadius.pill} />
        </View>
      </View>
    </View>
  );
}

export function OrderCardSkeleton() {
  return (
    <View style={[styles.orderCard, Shadows.soft]}>
      <View style={styles.rowBetween}>
        <View style={{ flex: 1 }}>
          <SkeletonBox width={110} height={16} />
          <SkeletonBox width={140} height={12} style={{ marginTop: 6 }} />
        </View>
        <SkeletonBox width={96} height={24} borderRadius={BorderRadius.pill} />
      </View>
      <View style={styles.divider} />
      <SkeletonBox width="90%" height={14} />
      <View style={[styles.rowBetween, { marginTop: 14 }]}>
        <SkeletonBox width={82} height={22} borderRadius={BorderRadius.sm} />
        <SkeletonBox width={78} height={18} />
      </View>
    </View>
  );
}

export function MembershipSkeleton() {
  return (
    <View style={{ gap: Spacing.md }}>
      <SkeletonBox height={210} borderRadius={BorderRadius.xl} />
      <SkeletonBox height={110} borderRadius={BorderRadius.xl} />
      <SkeletonBox height={110} borderRadius={BorderRadius.xl} />
      <SkeletonBox height={96} borderRadius={BorderRadius.xl} />
    </View>
  );
}

export function FoodDetailSkeleton() {
  return (
    <View style={{ flex: 1, backgroundColor: Colors.background }}>
      <SkeletonBox height={320} borderRadius={0} />
      <View style={{ padding: Spacing.lg, gap: Spacing.md }}>
        <View style={styles.rowBetween}>
          <SkeletonBox width={88} height={22} borderRadius={BorderRadius.pill} />
          <SkeletonBox width={64} height={18} />
        </View>
        <SkeletonBox width="78%" height={28} />
        <SkeletonBox width="100%" height={14} />
        <SkeletonBox width="88%" height={14} />
        <View style={[styles.rowBetween, { marginTop: Spacing.sm }]}>
          <SkeletonBox width="31%" height={68} borderRadius={BorderRadius.lg} />
          <SkeletonBox width="31%" height={68} borderRadius={BorderRadius.lg} />
          <SkeletonBox width="31%" height={68} borderRadius={BorderRadius.lg} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: Colors.beige,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.md,
  },
  compactCard: {
    width: 210,
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    marginRight: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  compactBody: {
    padding: Spacing.md,
  },
  horizontalCard: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    gap: Spacing.md,
    alignItems: 'center',
  },
  horizontalBody: {
    flex: 1,
  },
  verticalCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  verticalBody: {
    padding: Spacing.lg,
  },
  orderCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginVertical: Spacing.md,
  },
});
