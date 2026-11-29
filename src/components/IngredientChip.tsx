import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Fonts, BorderRadius, Spacing } from '@/constants/theme';

interface IngredientChipProps {
  label: string;
  size?: 'sm' | 'md';
}

export function IngredientChip({ label, size = 'sm' }: IngredientChipProps) {
  return (
    <View style={[styles.chip, size === 'md' && styles.chipMd]}>
      <Text style={[styles.text, size === 'md' && styles.textMd]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    backgroundColor: Colors.beige,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BorderRadius.pill,
    marginRight: 6,
    marginBottom: 6,
  },
  chipMd: {
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  text: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 11,
    color: Colors.primary,
  },
  textMd: {
    fontSize: 13,
  },
});
