import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Switch } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Fonts, Spacing, BorderRadius, Shadows } from '@/constants/theme';
import { PageHeader } from '@/components/PageHeader';
import {
  loadNotificationPreferences,
  saveNotificationPreferences,
  DEFAULT_NOTIFICATION_PREFS,
  type NotificationPreferences,
} from '@/utils/preferencesStorage';

export default function NotificationPreferencesScreen() {
  const insets = useSafeAreaInsets();
  const [prefs, setPrefs] = useState<NotificationPreferences>(DEFAULT_NOTIFICATION_PREFS);

  useEffect(() => {
    loadNotificationPreferences().then(setPrefs);
  }, []);

  const toggleSetting = async (key: keyof NotificationPreferences) => {
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    await saveNotificationPreferences(next);
  };

  const rows: Array<{
    key: keyof NotificationPreferences;
    title: string;
    desc: string;
    icon: keyof typeof Feather.glyphMap;
  }> = [
    {
      key: 'orderUpdates',
      title: 'Order Status Updates',
      desc: 'Get notified when the kitchen starts crafting your bowl and when it is ready.',
      icon: 'package',
    },
    {
      key: 'promotionsAndRewards',
      title: 'Promotions & Rewards',
      desc: 'Farsly Club bonus point events, member vouchers, and birthday perks.',
      icon: 'award',
    },
    {
      key: 'newSeasonalBowls',
      title: 'New Seasonal Bowls',
      desc: 'Be the first to know when fresh harvest recipes arrive on the menu.',
      icon: 'sun',
    },
  ];

  return (
    <View style={styles.container}>
      <PageHeader title="Notifications" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 24) + Spacing.xl },
        ]}
      >
        <Text style={styles.subtitle}>
          Manage what updates you receive from Farsly. Changes save automatically.
        </Text>

        <View style={[styles.card, Shadows.soft]}>
          {rows.map((row, idx) => (
            <View key={row.key}>
              <View style={styles.row}>
                <View style={styles.iconBox}>
                  <Feather name={row.icon} size={18} color={Colors.primary} />
                </View>

                <View style={styles.rowText}>
                  <Text style={styles.rowTitle}>{row.title}</Text>
                  <Text style={styles.rowDesc}>{row.desc}</Text>
                </View>

                <Switch
                  value={prefs[row.key]}
                  onValueChange={() => toggleSetting(row.key)}
                  trackColor={{ false: Colors.border, true: Colors.coral }}
                  thumbColor={Colors.white}
                />
              </View>
              {idx < rows.length - 1 && <View style={styles.divider} />}
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollContent: { paddingHorizontal: Spacing.lg, paddingTop: Spacing.md },
  subtitle: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.secondary,
    marginBottom: Spacing.lg,
    lineHeight: 19,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.beige,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: { flex: 1 },
  rowTitle: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 14,
    color: Colors.primary,
  },
  rowDesc: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.secondary,
    marginTop: 2,
    lineHeight: 17,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.borderLight,
    marginLeft: 70,
  },
});
