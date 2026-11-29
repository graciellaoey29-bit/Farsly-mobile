import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  TextInput,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Fonts, Spacing, BorderRadius, Shadows } from '@/constants/theme';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/Button';
import {
  loadPaymentPreferences,
  savePaymentPreferences,
  DEFAULT_PAYMENT_PREFS,
  type PaymentMethodId,
  type PaymentPreferences,
} from '@/utils/preferencesStorage';

const PAYMENT_OPTIONS: Array<{
  id: PaymentMethodId;
  title: string;
  subtitle: string;
  icon: keyof typeof Feather.glyphMap;
}> = [
  {
    id: 'cod',
    title: 'Cash on Delivery / Counter',
    subtitle: 'Pay directly when your meal arrives or at pickup',
    icon: 'dollar-sign',
  },
  {
    id: 'card',
    title: 'Credit or Debit Card',
    subtitle: 'Pay securely at checkout or terminal (no CVV stored)',
    icon: 'credit-card',
  },
  {
    id: 'ewallet',
    title: 'Digital E-Wallet',
    subtitle: 'Quick mobile wallet or QRIS checkout',
    icon: 'smartphone',
  },
];

export default function PaymentMethodsScreen() {
  const insets = useSafeAreaInsets();
  const [prefs, setPrefs] = useState<PaymentPreferences>(DEFAULT_PAYMENT_PREFS);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    loadPaymentPreferences().then(setPrefs);
  }, []);

  const selectMethod = async (id: PaymentMethodId) => {
    const next = { ...prefs, selectedMethod: id };
    setPrefs(next);
    await savePaymentPreferences(next);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleSaveNickname = async () => {
    await savePaymentPreferences(prefs);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <View style={styles.container}>
      <PageHeader title="Payment Methods" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 24) + Spacing.xl },
        ]}
      >
        <Text style={styles.sectionSubtitle}>
          Choose your default payment preference for faster Farsly checkouts.
        </Text>

        <View style={styles.list}>
          {PAYMENT_OPTIONS.map((option) => {
            const active = prefs.selectedMethod === option.id;
            return (
              <Pressable
                key={option.id}
                onPress={() => selectMethod(option.id)}
                style={({ pressed }) => [
                  styles.optionCard,
                  active && styles.optionCardActive,
                  Shadows.soft,
                  pressed && { opacity: 0.92 },
                ]}
              >
                <View style={[styles.iconCircle, active && styles.iconCircleActive]}>
                  <Feather
                    name={option.icon}
                    size={18}
                    color={active ? Colors.white : Colors.primary}
                  />
                </View>

                <View style={styles.optionText}>
                  <Text style={styles.optionTitle}>{option.title}</Text>
                  <Text style={styles.optionDesc}>{option.subtitle}</Text>
                </View>

                <View style={[styles.radioOuter, active && styles.radioOuterActive]}>
                  {active && <View style={styles.radioInner} />}
                </View>
              </Pressable>
            );
          })}
        </View>

        {prefs.selectedMethod === 'card' && (
          <View style={[styles.noteCard, Shadows.soft]}>
            <Text style={styles.noteTitle}>Card Label (Optional)</Text>
            <Text style={styles.noteHint}>
              Add a friendly label like &ldquo;Personal Visa&rdquo;. For security, full card numbers and CVVs are never stored on your device.
            </Text>
            <TextInput
              style={styles.input}
              value={prefs.cardNickname || ''}
              onChangeText={(text) => setPrefs((p) => ({ ...p, cardNickname: text }))}
              placeholder="e.g. Personal Visa"
              placeholderTextColor={Colors.textLight}
            />
            <Button
              title="Save Card Label"
              onPress={handleSaveNickname}
              variant="primary"
              size="md"
              style={{ marginTop: Spacing.md }}
            />
          </View>
        )}

        {savedNotice && (
          <View style={styles.savedBanner}>
            <Feather name="check-circle" size={16} color={Colors.success} />
            <Text style={styles.savedText}>Default payment preference saved.</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollContent: { paddingHorizontal: Spacing.lg, paddingTop: Spacing.md },
  sectionSubtitle: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.secondary,
    marginBottom: Spacing.lg,
    lineHeight: 19,
  },
  list: { gap: Spacing.md },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    borderWidth: 1.5,
    borderColor: Colors.borderLight,
    gap: Spacing.md,
  },
  optionCardActive: {
    borderColor: Colors.coral,
    backgroundColor: '#FFFAF7',
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Colors.beige,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircleActive: {
    backgroundColor: Colors.primary,
  },
  optionText: { flex: 1 },
  optionTitle: {
    fontFamily: Fonts.heading,
    fontSize: 15,
    color: Colors.primary,
  },
  optionDesc: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.secondary,
    marginTop: 2,
    lineHeight: 17,
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterActive: {
    borderColor: Colors.coral,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.coral,
  },
  noteCard: {
    marginTop: Spacing.xl,
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  noteTitle: {
    fontFamily: Fonts.heading,
    fontSize: 16,
    color: Colors.primary,
    marginBottom: 4,
  },
  noteHint: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.secondary,
    lineHeight: 17,
    marginBottom: Spacing.md,
  },
  input: {
    backgroundColor: Colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    fontFamily: Fonts.body,
    fontSize: 14,
    color: Colors.primary,
  },
  savedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.successSoft,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginTop: Spacing.lg,
  },
  savedText: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 13,
    color: Colors.success,
  },
});
