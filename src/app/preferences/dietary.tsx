import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Fonts, Spacing, BorderRadius, Shadows } from '@/constants/theme';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/Button';
import {
  loadDietaryPreferences,
  saveDietaryPreferences,
  DEFAULT_DIETARY_PREFS,
  type DietaryPreferences,
} from '@/utils/preferencesStorage';

const DIETARY_TAGS = [
  'High-Protein',
  'Vegan',
  'Vegetarian',
  'Gluten-Free',
  'Dairy-Free',
  'Nut-Free',
  'Low-Carb',
  'Pescatarian',
];

export default function DietaryPreferencesScreen() {
  const insets = useSafeAreaInsets();
  const [prefs, setPrefs] = useState<DietaryPreferences>(DEFAULT_DIETARY_PREFS);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    loadDietaryPreferences().then(setPrefs);
  }, []);

  const toggleTag = async (tag: string) => {
    const exists = prefs.tags.includes(tag);
    const nextTags = exists ? prefs.tags.filter((t) => t !== tag) : [...prefs.tags, tag];
    const next = { ...prefs, tags: nextTags };
    setPrefs(next);
    await saveDietaryPreferences(next);
  };

  const handleSaveAll = async () => {
    await saveDietaryPreferences(prefs);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <PageHeader title="Dietary Preferences" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 24) + Spacing.xl },
        ]}
      >
        <Text style={styles.sectionTitle}>Lifestyle &amp; Nutrition Tags</Text>
        <Text style={styles.sectionSubtitle}>
          Select your dietary preferences so we can highlight your best meal matches.
        </Text>

        <View style={styles.tagsWrap}>
          {DIETARY_TAGS.map((tag) => {
            const active = prefs.tags.includes(tag);
            return (
              <Pressable
                key={tag}
                onPress={() => toggleTag(tag)}
                style={[styles.tagPill, active && styles.tagPillActive, Shadows.soft]}
              >
                <Feather
                  name={active ? 'check' : 'plus'}
                  size={14}
                  color={active ? Colors.white : Colors.primary}
                />
                <Text style={[styles.tagText, active && styles.tagTextActive]}>{tag}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={[styles.notesCard, Shadows.soft]}>
          <Text style={styles.notesTitle}>Allergen &amp; Kitchen Notes</Text>
          <Text style={styles.notesSubtitle}>
            Specify any allergies (e.g., sesame, shellfish, soy) to keep handy when ordering.
          </Text>
          <TextInput
            style={styles.input}
            value={prefs.allergyNotes}
            onChangeText={(text) => setPrefs((p) => ({ ...p, allergyNotes: text }))}
            placeholder="e.g. No sesame seeds, severe peanut allergy"
            placeholderTextColor={Colors.textLight}
            multiline
            numberOfLines={3}
          />
          <Button
            title="Save Preferences"
            onPress={handleSaveAll}
            variant="primary"
            size="md"
            style={{ marginTop: Spacing.md }}
          />
        </View>

        {savedNotice && (
          <View style={styles.savedBanner}>
            <Feather name="check-circle" size={16} color={Colors.success} />
            <Text style={styles.savedText}>Dietary preferences saved.</Text>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollContent: { paddingHorizontal: Spacing.lg, paddingTop: Spacing.md },
  sectionTitle: {
    fontFamily: Fonts.heading,
    fontSize: 19,
    color: Colors.primary,
  },
  sectionSubtitle: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.secondary,
    marginTop: 4,
    marginBottom: Spacing.lg,
    lineHeight: 19,
  },
  tagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  tagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: BorderRadius.pill,
    backgroundColor: Colors.white,
    borderWidth: 1.5,
    borderColor: Colors.borderLight,
  },
  tagPillActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  tagText: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 13,
    color: Colors.primary,
  },
  tagTextActive: {
    color: Colors.white,
  },
  notesCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  notesTitle: {
    fontFamily: Fonts.heading,
    fontSize: 16,
    color: Colors.primary,
    marginBottom: 4,
  },
  notesSubtitle: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.secondary,
    marginBottom: Spacing.md,
    lineHeight: 17,
  },
  input: {
    backgroundColor: Colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    minHeight: 84,
    textAlignVertical: 'top',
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
