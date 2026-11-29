import React from 'react';
import { Tabs, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';
import { Colors, Fonts, Spacing } from '@/constants/theme';
import { useCart } from '@/context/CartContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

function HeaderBar() {
  const router = useRouter();
  const { itemCount } = useCart();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.header, { paddingTop: insets.top + 6 }]}>
      <Pressable onPress={() => router.push('/(tabs)')}>
        <Text style={styles.logo}>Farsly</Text>
      </Pressable>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Pressable
          onPress={() => router.push('/farrel')}
          style={({ pressed }) => [
            {
              flexDirection: 'row',
              alignItems: 'center',
              gap: 5,
              backgroundColor: Colors.primary,
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 999,
            },
            pressed && { opacity: 0.85 },
          ]}
          hitSlop={8}
        >
          <Ionicons name="sparkles" size={13} color={Colors.coral} />
          <Text style={{ fontFamily: Fonts.bodySemiBold, fontSize: 12, color: Colors.white }}>
            Farrel
          </Text>
        </Pressable>
        <Pressable
          onPress={() => router.push('/cart')}
          style={({ pressed }) => [styles.cartButton, pressed && styles.cartButtonPressed]}
          hitSlop={12}
        >
          <Feather name="shopping-bag" size={22} color={Colors.primary} />
          {itemCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {itemCount > 99 ? '99+' : itemCount}
              </Text>
            </View>
          )}
        </Pressable>
      </View>
    </View>
  );
}

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      <HeaderBar />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: Colors.primary,
          tabBarInactiveTintColor: Colors.secondary,
          tabBarStyle: [
            styles.tabBar,
            {
              paddingBottom: Math.max(insets.bottom, 8),
              height: 56 + Math.max(insets.bottom, 8),
            },
          ],
          tabBarLabelStyle: styles.tabLabel,
          tabBarShowLabel: true,
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
            tabBarIcon: ({ focused }) => {
              const iconColor = focused ? Colors.primary : Colors.secondary;
              return (
                <View style={styles.iconWrapper}>
                  <Feather name="home" size={21} color={iconColor} />
                  {focused && <View style={styles.activeDot} />}
                </View>
              );
            },
          }}
        />
        <Tabs.Screen
          name="menu"
          options={{
            title: 'Menu',
            tabBarIcon: ({ focused }) => {
              const iconColor = focused ? Colors.primary : Colors.secondary;
              return (
                <View style={styles.iconWrapper}>
                  <Feather name="book-open" size={21} color={iconColor} />
                  {focused && <View style={styles.activeDot} />}
                </View>
              );
            },
          }}
        />
        <Tabs.Screen
          name="favorites"
          options={{
            title: 'Favorites',
            tabBarIcon: ({ focused }) => {
              const iconColor = focused ? Colors.primary : Colors.secondary;
              return (
                <View style={styles.iconWrapper}>
                  <Feather name="heart" size={21} color={iconColor} />
                  {focused && <View style={styles.activeDot} />}
                </View>
              );
            },
          }}
        />
        <Tabs.Screen
          name="orders"
          options={{
            title: 'Orders',
            tabBarIcon: ({ focused }) => {
              const iconColor = focused ? Colors.primary : Colors.secondary;
              return (
                <View style={styles.iconWrapper}>
                  <Feather name="package" size={21} color={iconColor} />
                  {focused && <View style={styles.activeDot} />}
                </View>
              );
            },
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: 'Profile',
            tabBarIcon: ({ focused }) => {
              const iconColor = focused ? Colors.primary : Colors.secondary;
              return (
                <View style={styles.iconWrapper}>
                  <Feather name="user" size={21} color={iconColor} />
                  {focused && <View style={styles.activeDot} />}
                </View>
              );
            },
          }}
        />
      </Tabs>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  logo: {
    fontFamily: Fonts.heading,
    fontSize: 28,
    color: Colors.primary,
    letterSpacing: -0.5,
  },
  cartButton: {
    position: 'relative',
    padding: Spacing.xs,
  },
  cartButtonPressed: {
    opacity: 0.7,
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -4,
    backgroundColor: Colors.coral,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: Colors.white,
    fontSize: 10,
    fontFamily: Fonts.bodyBold,
  },
  tabBar: {
    backgroundColor: Colors.white,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
    paddingTop: 6,
  },
  tabLabel: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 10,
    marginTop: 2,
  },
  iconWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 28,
  },
  activeDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.coral,
    marginTop: 2,
  },
});
