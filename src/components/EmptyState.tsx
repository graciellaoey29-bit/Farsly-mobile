import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import { Colors, Fonts, Spacing, BorderRadius } from '@/constants/theme';
import { Button } from './Button';

interface EmptyStateProps {
  icon?: keyof typeof Feather.glyphMap;
  title: string;
  description: string;
  actionTitle?: string;
  onAction?: () => void;
  secondaryActionTitle?: string;
  onSecondaryAction?: () => void;
  variant?: 'default' | 'error';
}

export function EmptyState({
  icon = 'inbox',
  title,
  description,
  actionTitle,
  onAction,
  secondaryActionTitle,
  onSecondaryAction,
  variant = 'default',
}: EmptyStateProps) {
  const isError = variant === 'error';

  return (
    <Animated.View entering={FadeIn.duration(280)} style={styles.container}>
      <View style={[styles.iconCircle, isError && styles.errorIconCircle]}>
        <Feather
          name={icon}
          size={30}
          color={isError ? Colors.error : Colors.secondary}
        />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>

      <View style={styles.actionsRow}>
        {actionTitle && onAction && (
          <Button
            title={actionTitle}
            onPress={onAction}
            variant={isError ? 'dark' : 'primary'}
            size="md"
            style={styles.actionBtn}
          />
        )}
        {secondaryActionTitle && onSecondaryAction && (
          <Button
            title={secondaryActionTitle}
            onPress={onSecondaryAction}
            variant="outline"
            size="md"
            style={styles.actionBtn}
          />
        )}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxl,
    paddingHorizontal: Spacing.xl,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.beige,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  errorIconCircle: {
    backgroundColor: Colors.errorSoft,
    borderWidth: 1,
    borderColor: 'rgba(185, 93, 93, 0.22)',
  },
  title: {
    fontFamily: Fonts.heading,
    fontSize: 20,
    color: Colors.primary,
    textAlign: 'center',
    marginBottom: Spacing.xs,
  },
  description: {
    fontFamily: Fonts.body,
    fontSize: 14,
    color: Colors.secondary,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 300,
    marginBottom: Spacing.lg,
  },
  actionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  actionBtn: {
    minWidth: 150,
    borderRadius: BorderRadius.pill,
  },
});
