import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Fonts, BorderRadius } from '@/constants/theme';

interface BadgeProps {
  label: string;
}

export function Badge({ label }: BadgeProps) {
  const getBadgeColor = (text: string) => {
    const upper = text.toUpperCase();
    if (upper.includes('POPULAR')) return Colors.badgePopular;
    if (upper.includes('NEW')) return Colors.badgeNew;
    if (upper.includes('SEASONAL')) return Colors.badgeSeasonal;
    if (upper.includes('ORGANIC')) return Colors.badgeOrganic;
    return Colors.coral;
  };

  const bgColor = getBadgeColor(label);

  return (
    <View style={[styles.badge, { backgroundColor: bgColor }]}>
      <Text style={styles.text}>{label.toUpperCase()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.sm,
    alignSelf: 'flex-start',
  },
  text: {
    fontFamily: Fonts.bodyBold,
    fontSize: 9,
    color: Colors.white,
    letterSpacing: 0.8,
  },
});
