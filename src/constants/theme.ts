import { StyleSheet, ViewStyle } from 'react-native';

export const Colors = {
  // Primary Palette
  background: '#F5F0E8', // Warm Cream
  primary: '#20372F', // Deep Forest Green
  coral: '#DF8673', // Soft Coral
  secondary: '#74827A', // Muted Sage
  white: '#FFFFFF', // Pure White
  beige: '#EDE6DC', // Soft Beige
  rose: '#B95D5D', // Muted Rose

  // Functional / Status
  border: '#E3DDD3',
  borderLight: '#ECE6DC',
  cardShadow: 'rgba(32, 55, 47, 0.08)',
  textLight: '#8C9B93',
  textMuted: '#74827A',
  error: '#B95D5D',
  errorSoft: '#F9ECEC',
  success: '#2E694D',
  successSoft: '#EBF4F0',
  warning: '#D99B43',
  warningSoft: '#FDF5E6',
  coralSoft: '#FDF0EE',
  surfaceSubtle: '#FAF7F2',

  // Badges
  badgePopular: '#DF8673',
  badgeNew: '#20372F',
  badgeSeasonal: '#B95D5D',
  badgeOrganic: '#3B6852',
};

export const Typography = {
  heroTitle: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 30, lineHeight: 36 },
  pageTitle: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 26, lineHeight: 32 },
  sectionTitle: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 20, lineHeight: 26 },
  cardTitle: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 16, lineHeight: 22 },
  body: { fontFamily: 'PlusJakartaSans_400Regular', fontSize: 14, lineHeight: 20 },
  bodySmall: { fontFamily: 'PlusJakartaSans_400Regular', fontSize: 12, lineHeight: 18 },
  label: { fontFamily: 'PlusJakartaSans_600SemiBold', fontSize: 12, lineHeight: 16 },
  eyebrow: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 10, letterSpacing: 1.4 },
};

export const Fonts = {
  heading: 'PlayfairDisplay_700Bold',
  headingMedium: 'PlayfairDisplay_500Medium',
  headingRegular: 'PlayfairDisplay_400Regular',
  body: 'PlusJakartaSans_400Regular',
  bodyMedium: 'PlusJakartaSans_500Medium',
  bodySemiBold: 'PlusJakartaSans_600SemiBold',
  bodyBold: 'PlusJakartaSans_700Bold',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
  xxl: 36,
  hero: 44,
};

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 9999,
};

export const Shadows = StyleSheet.create({
  soft: {
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },
  card: {
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 3,
  },
  floating: {
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 6,
  },
});
