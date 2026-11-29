import React from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { Colors, Fonts, Spacing } from '@/constants/theme';

interface LoadingScreenProps {
  message?: string;
}

export default function LoadingScreen({ message }: LoadingScreenProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.brand}>Farsly</Text>
      <ActivityIndicator size="large" color={Colors.coral} style={styles.spinner} />
      {message && <Text style={styles.message}>{message}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  brand: {
    fontFamily: Fonts.heading,
    fontSize: 34,
    color: Colors.primary,
    marginBottom: Spacing.lg,
    letterSpacing: -0.5,
  },
  spinner: {
    marginVertical: Spacing.md,
  },
  message: {
    fontFamily: Fonts.body,
    fontSize: 14,
    color: Colors.secondary,
    textAlign: 'center',
    marginTop: Spacing.xs,
  },
});
