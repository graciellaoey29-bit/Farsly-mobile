import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  Alert,
  Platform,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { Colors, Fonts, Spacing, BorderRadius, Shadows } from '@/constants/theme';
import { Button } from '@/components/Button';
import { useAuth } from '@/context/AuthContext';
import {
  loadSavedAddresses,
  loadPaymentPreferences,
  loadDietaryPreferences,
  loadNotificationPreferences,
} from '@/utils/preferencesStorage';

const PAYMENT_LABELS: Record<string, string> = {
  cod: 'Cash on Delivery',
  card: 'Credit / Debit Card',
  ewallet: 'Digital E-Wallet',
};

export default function ProfileScreen() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  const [addressSummary, setAddressSummary] = useState('No address saved');
  const [paymentSummary, setPaymentSummary] = useState('Cash on Delivery');
  const [dietarySummary, setDietarySummary] = useState('None selected');
  const [notifSummary, setNotifSummary] = useState('All updates enabled');

  useFocusEffect(
    useCallback(() => {
      let active = true;
      async function refreshPrefs() {
        const [addrs, pay, diet, notif] = await Promise.all([
          loadSavedAddresses(),
          loadPaymentPreferences(),
          loadDietaryPreferences(),
          loadNotificationPreferences(),
        ]);

        if (!active) return;

        const defaultAddr = addrs.find((a) => a.isDefault) || addrs[0];
        setAddressSummary(
          defaultAddr
            ? `${defaultAddr.label} • ${defaultAddr.street}`
            : 'Add a delivery address',
        );

        const payBase = PAYMENT_LABELS[pay.selectedMethod] || 'Cash on Delivery';
        setPaymentSummary(
          pay.selectedMethod === 'card' && pay.cardNickname
            ? `${payBase} (${pay.cardNickname})`
            : payBase,
        );

        setDietarySummary(
          diet.tags.length > 0
            ? `${diet.tags.slice(0, 2).join(', ')}${diet.tags.length > 2 ? ` +${diet.tags.length - 2}` : ''}`
            : 'Set tags & allergies',
        );

        const enabledCount = [
          notif.orderUpdates,
          notif.promotionsAndRewards,
          notif.newSeasonalBowls,
        ].filter(Boolean).length;
        setNotifSummary(
          enabledCount === 0
            ? 'All muted'
            : `${enabledCount} of 3 categories active`,
        );
      }

      refreshPrefs();
      return () => {
        active = false;
      };
    }, []),
  );

  const performLogout = async () => {
    try {
      setSigningOut(true);
      await logout();
      if (router.canDismiss()) {
        router.dismissAll();
      }
      router.replace('/login');
    } finally {
      setSigningOut(false);
    }
  };

  const handleLogout = () => {
    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to sign out of your Farsly account?')) {
        performLogout();
      }
      return;
    }

    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out of your Farsly account?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: performLogout,
        },
      ],
    );
  };

  const getInitials = (name?: string) => {
    if (!name) return 'F';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return parts[0].slice(0, 2).toUpperCase();
  };

  if (!isAuthenticated) {
    return (
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.authPromptContainer}
      >
        <View style={styles.authCard}>
          <View style={styles.authIconCircle}>
            <Feather name="user" size={32} color={Colors.primary} />
          </View>
          <Text style={styles.authTitle}>Your Farsly Profile</Text>
          <Text style={styles.authDesc}>
            Sign in to track orders, save your favorite meals, earn Farsly Club points, and enjoy exclusive member perks.
          </Text>

          <Button
            title="Sign In to Account"
            onPress={() => router.push('/login')}
            variant="primary"
            size="lg"
            style={styles.authBtn}
          />

          <Button
            title="Create New Account"
            onPress={() => router.push('/register')}
            variant="outline"
            size="md"
            style={styles.authBtn}
          />
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* User Header Profile Card */}
      <View style={[styles.profileHeaderCard, Shadows.card]}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarText}>{getInitials(user?.name)}</Text>
        </View>

        <View style={styles.userTextInfo}>
          <Text style={styles.userName}>{user?.name || 'Farsly Member'}</Text>
          <Text style={styles.userEmail}>{user?.email}</Text>
          <View style={styles.memberTag}>
            <Feather name="award" size={12} color={Colors.coral} />
            <Text style={styles.memberTagText}>FARSLY CLUB MEMBER</Text>
          </View>
        </View>
      </View>

      {/* Quick Navigation Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Activity &amp; Experience</Text>
        <View style={[styles.menuListCard, Shadows.soft]}>
          <Pressable
            onPress={() => router.push('/(tabs)/orders')}
            style={({ pressed }) => [styles.menuItem, pressed && styles.pressed]}
          >
            <View style={styles.menuItemLeft}>
              <View style={[styles.iconBox, { backgroundColor: '#EBF4F0' }]}>
                <Feather name="package" size={18} color={Colors.primary} />
              </View>
              <Text style={styles.menuItemLabel}>My Orders</Text>
            </View>
            <Feather name="chevron-right" size={18} color={Colors.secondary} />
          </Pressable>

          <View style={styles.menuDivider} />

          <Pressable
            onPress={() => router.push('/(tabs)/favorites')}
            style={({ pressed }) => [styles.menuItem, pressed && styles.pressed]}
          >
            <View style={styles.menuItemLeft}>
              <View style={[styles.iconBox, { backgroundColor: '#FDF0EE' }]}>
                <Feather name="heart" size={18} color={Colors.coral} />
              </View>
              <Text style={styles.menuItemLabel}>Saved Favorites</Text>
            </View>
            <Feather name="chevron-right" size={18} color={Colors.secondary} />
          </Pressable>

          <View style={styles.menuDivider} />

          <Pressable
            onPress={() => router.push('/farsly-club')}
            style={({ pressed }) => [styles.menuItem, pressed && styles.pressed]}
          >
            <View style={styles.menuItemLeft}>
              <View style={[styles.iconBox, { backgroundColor: '#F3EFE9' }]}>
                <Feather name="award" size={18} color={Colors.primary} />
              </View>
              <Text style={styles.menuItemLabel}>Farsly Club Rewards</Text>
            </View>
            <Feather name="chevron-right" size={18} color={Colors.secondary} />
          </Pressable>

          <View style={styles.menuDivider} />

          <Pressable
            onPress={() => router.push('/build-bowl')}
            style={({ pressed }) => [styles.menuItem, pressed && styles.pressed]}
          >
            <View style={styles.menuItemLeft}>
              <View style={[styles.iconBox, { backgroundColor: '#F9F4EB' }]}>
                <Feather name="edit-3" size={18} color={Colors.warning} />
              </View>
              <Text style={styles.menuItemLabel}>Build Your Bowl</Text>
            </View>
            <Feather name="chevron-right" size={18} color={Colors.secondary} />
          </Pressable>
        </View>
      </View>

      {/* Account Preferences */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account Preferences</Text>
        <View style={[styles.menuListCard, Shadows.soft]}>
          <Pressable
            onPress={() => router.push('/preferences/addresses')}
            style={({ pressed }) => [styles.menuItem, pressed && styles.pressed]}
          >
            <View style={styles.menuItemLeft}>
              <View style={styles.iconBox}>
                <Feather name="map-pin" size={18} color={Colors.primary} />
              </View>
              <View style={styles.prefTextCol}>
                <Text style={styles.menuItemLabel}>Saved Addresses</Text>
                <Text style={styles.prefSublabel} numberOfLines={1}>
                  {addressSummary}
                </Text>
              </View>
            </View>
            <Feather name="chevron-right" size={18} color={Colors.secondary} />
          </Pressable>

          <View style={styles.menuDivider} />

          <Pressable
            onPress={() => router.push('/preferences/payment-methods')}
            style={({ pressed }) => [styles.menuItem, pressed && styles.pressed]}
          >
            <View style={styles.menuItemLeft}>
              <View style={styles.iconBox}>
                <Feather name="credit-card" size={18} color={Colors.primary} />
              </View>
              <View style={styles.prefTextCol}>
                <Text style={styles.menuItemLabel}>Payment Methods</Text>
                <Text style={styles.prefSublabel} numberOfLines={1}>
                  {paymentSummary}
                </Text>
              </View>
            </View>
            <Feather name="chevron-right" size={18} color={Colors.secondary} />
          </Pressable>

          <View style={styles.menuDivider} />

          <Pressable
            onPress={() => router.push('/preferences/dietary')}
            style={({ pressed }) => [styles.menuItem, pressed && styles.pressed]}
          >
            <View style={styles.menuItemLeft}>
              <View style={styles.iconBox}>
                <Feather name="shield" size={18} color={Colors.primary} />
              </View>
              <View style={styles.prefTextCol}>
                <Text style={styles.menuItemLabel}>Dietary Preferences</Text>
                <Text style={styles.prefSublabel} numberOfLines={1}>
                  {dietarySummary}
                </Text>
              </View>
            </View>
            <Feather name="chevron-right" size={18} color={Colors.secondary} />
          </Pressable>

          <View style={styles.menuDivider} />

          <Pressable
            onPress={() => router.push('/preferences/notifications')}
            style={({ pressed }) => [styles.menuItem, pressed && styles.pressed]}
          >
            <View style={styles.menuItemLeft}>
              <View style={styles.iconBox}>
                <Feather name="bell" size={18} color={Colors.primary} />
              </View>
              <View style={styles.prefTextCol}>
                <Text style={styles.menuItemLabel}>Notifications</Text>
                <Text style={styles.prefSublabel} numberOfLines={1}>
                  {notifSummary}
                </Text>
              </View>
            </View>
            <Feather name="chevron-right" size={18} color={Colors.secondary} />
          </Pressable>
        </View>
      </View>

      {/* Sign Out Action */}
      <View style={styles.logoutSection}>
        <Pressable
          onPress={handleLogout}
          disabled={signingOut}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.signOutButton,
            pressed && !signingOut && styles.signOutButtonPressed,
            signingOut && { opacity: 0.6 },
          ]}
        >
          <Feather name="log-out" size={17} color={Colors.rose} />
          <Text style={styles.signOutText}>
            {signingOut ? 'Signing Out...' : 'Sign Out'}
          </Text>
        </Pressable>
      </View>

      {/* App Info Footer */}
      <View style={styles.appInfo}>
        <Text style={styles.appVersion}>Farsly Mobile v1.0.0</Text>
        <Text style={styles.appTagline}>Freshly made. Thoughtfully yours. 🌿</Text>
      </View>

      <View style={{ height: 40 }} />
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
  authPromptContainer: {
    flex: 1,
    padding: Spacing.xl,
    justifyContent: 'center',
  },
  authCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.borderLight,
    ...Shadows.card,
  },
  authIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.beige,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  authTitle: {
    fontFamily: Fonts.heading,
    fontSize: 22,
    color: Colors.primary,
    marginBottom: Spacing.xs,
  },
  authDesc: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.secondary,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: Spacing.xl,
  },
  authBtn: {
    width: '100%',
    marginBottom: Spacing.sm,
  },
  profileHeaderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  avatarCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  avatarText: {
    fontFamily: Fonts.heading,
    fontSize: 22,
    color: Colors.white,
  },
  userTextInfo: {
    flex: 1,
  },
  userName: {
    fontFamily: Fonts.heading,
    fontSize: 20,
    color: Colors.primary,
  },
  userEmail: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.secondary,
    marginTop: 2,
    marginBottom: 6,
  },
  memberTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.beige,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.pill,
    alignSelf: 'flex-start',
  },
  memberTagText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 9,
    color: Colors.primary,
    letterSpacing: 0.8,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontFamily: Fonts.heading,
    fontSize: 17,
    color: Colors.primary,
    marginBottom: Spacing.sm,
  },
  menuListCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: Spacing.lg,
  },
  menuItemLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginRight: Spacing.sm,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.beige,
    alignItems: 'center',
    justifyContent: 'center',
  },
  prefTextCol: {
    flex: 1,
  },
  menuItemLabel: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 14,
    color: Colors.primary,
  },
  prefSublabel: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.secondary,
    marginTop: 1,
  },
  menuDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.borderLight,
    marginLeft: 68,
  },
  logoutSection: {
    marginBottom: Spacing.xl,
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 48,
    paddingVertical: 13,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.pill,
    borderWidth: 1.5,
    borderColor: Colors.rose,
    backgroundColor: Colors.white,
    ...Shadows.soft,
  },
  signOutButtonPressed: {
    backgroundColor: Colors.errorSoft,
    transform: [{ scale: 0.98 }],
  },
  signOutText: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 15,
    color: Colors.rose,
  },
  appInfo: {
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  appVersion: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 12,
    color: Colors.textMuted,
  },
  appTagline: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.secondary,
    marginTop: 2,
  },
  pressed: {
    backgroundColor: 'rgba(32, 55, 47, 0.04)',
  },
});
