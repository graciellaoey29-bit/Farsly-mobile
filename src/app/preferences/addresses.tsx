import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Fonts, Spacing, BorderRadius, Shadows } from '@/constants/theme';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import {
  loadSavedAddresses,
  saveAddresses,
  type SavedAddress,
} from '@/utils/preferencesStorage';

const LABEL_PRESETS = ['Home', 'Work', 'Studio', 'Other'];

export default function SavedAddressesScreen() {
  const insets = useSafeAreaInsets();

  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [label, setLabel] = useState('Home');
  const [street, setStreet] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const hydrate = useCallback(async () => {
    const list = await loadSavedAddresses();
    setAddresses(list);
    setLoading(false);
  }, []);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const resetForm = () => {
    setEditingId(null);
    setLabel('Home');
    setStreet('');
    setNotes('');
    setFormError(null);
    setShowForm(false);
  };

  const openEdit = (addr: SavedAddress) => {
    setEditingId(addr.id);
    setLabel(addr.label);
    setStreet(addr.street);
    setNotes(addr.notes || '');
    setFormError(null);
    setShowForm(true);
  };

  const handleSave = async () => {
    const trimmedStreet = street.trim();
    const trimmedLabel = label.trim() || 'Home';
    if (!trimmedStreet) {
      setFormError('Please enter your street address.');
      return;
    }

    let next: SavedAddress[];
    if (editingId) {
      next = addresses.map((a) =>
        a.id === editingId
          ? { ...a, label: trimmedLabel, street: trimmedStreet, notes: notes.trim() }
          : a,
      );
    } else {
      const newEntry: SavedAddress = {
        id: `addr-${Date.now()}`,
        label: trimmedLabel,
        street: trimmedStreet,
        notes: notes.trim(),
        isDefault: addresses.length === 0,
      };
      next = [newEntry, ...addresses];
    }

    setAddresses(next);
    await saveAddresses(next);
    resetForm();
  };

  const handleSetDefault = async (id: string) => {
    const next = addresses.map((a) => ({ ...a, isDefault: a.id === id }));
    setAddresses(next);
    await saveAddresses(next);
  };

  const confirmDelete = (addr: SavedAddress) => {
    const executeDelete = async () => {
      const filtered = addresses.filter((a) => a.id !== addr.id);
      if (filtered.length > 0 && !filtered.some((a) => a.isDefault)) {
        filtered[0] = { ...filtered[0], isDefault: true };
      }
      setAddresses(filtered);
      await saveAddresses(filtered);
    };

    if (Platform.OS === 'web') {
      if (window.confirm(`Delete "${addr.label}"?`)) {
        executeDelete();
      }
      return;
    }

    Alert.alert('Delete Address', `Remove "${addr.label}" from saved addresses?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: executeDelete },
    ]);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <PageHeader
        title="Saved Addresses"
        rightAction={
          !showForm ? (
            <Pressable onPress={() => setShowForm(true)} hitSlop={10}>
              <Feather name="plus" size={22} color={Colors.primary} />
            </Pressable>
          ) : null
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 24) + Spacing.xl },
        ]}
      >
        {showForm && (
          <View style={[styles.formCard, Shadows.card]}>
            <Text style={styles.formTitle}>
              {editingId ? 'Edit Address' : 'Add Delivery Address'}
            </Text>

            <Text style={styles.fieldLabel}>Label</Text>
            <View style={styles.presetsRow}>
              {LABEL_PRESETS.map((preset) => {
                const active = label === preset;
                return (
                  <Pressable
                    key={preset}
                    onPress={() => setLabel(preset)}
                    style={[styles.presetChip, active && styles.presetChipActive]}
                  >
                    <Text style={[styles.presetText, active && styles.presetTextActive]}>
                      {preset}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={styles.fieldLabel}>Street Address</Text>
            <TextInput
              style={styles.input}
              value={street}
              onChangeText={(val) => {
                setStreet(val);
                if (formError) setFormError(null);
              }}
              placeholder="e.g. 420 Maple Grove Ave, Apt 4B"
              placeholderTextColor={Colors.textLight}
            />

            <Text style={styles.fieldLabel}>Delivery Instructions (Optional)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={notes}
              onChangeText={setNotes}
              placeholder="Gate code, ring bell, leave at front desk..."
              placeholderTextColor={Colors.textLight}
              multiline
              numberOfLines={2}
            />

            {formError && <Text style={styles.errorText}>{formError}</Text>}

            <View style={styles.formActions}>
              <Button
                title="Cancel"
                onPress={resetForm}
                variant="outline"
                size="md"
                style={{ flex: 1 }}
              />
              <Button
                title={editingId ? 'Save Changes' : 'Save Address'}
                onPress={handleSave}
                variant="primary"
                size="md"
                style={{ flex: 1 }}
              />
            </View>
          </View>
        )}

        {!loading && addresses.length === 0 && !showForm ? (
          <EmptyState
            icon="map-pin"
            title="No Saved Addresses"
            description="Save your home, office, or favorite delivery spot for faster checkout."
            actionTitle="Add Address"
            onAction={() => setShowForm(true)}
          />
        ) : (
          <View style={styles.list}>
            {addresses.map((addr) => (
              <View
                key={addr.id}
                style={[
                  styles.addressCard,
                  addr.isDefault && styles.addressCardDefault,
                  Shadows.soft,
                ]}
              >
                <View style={styles.cardHeader}>
                  <View style={styles.labelRow}>
                    <Feather name="map-pin" size={16} color={Colors.coral} />
                    <Text style={styles.addrLabel}>{addr.label}</Text>
                    {addr.isDefault && (
                      <View style={styles.defaultBadge}>
                        <Text style={styles.defaultBadgeText}>DEFAULT</Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.iconActions}>
                    <Pressable onPress={() => openEdit(addr)} hitSlop={8} style={styles.iconBtn}>
                      <Feather name="edit-2" size={16} color={Colors.primary} />
                    </Pressable>
                    <Pressable onPress={() => confirmDelete(addr)} hitSlop={8} style={styles.iconBtn}>
                      <Feather name="trash-2" size={16} color={Colors.rose} />
                    </Pressable>
                  </View>
                </View>

                <Text style={styles.addrStreet}>{addr.street}</Text>
                {addr.notes ? <Text style={styles.addrNotes}>{addr.notes}</Text> : null}

                {!addr.isDefault && (
                  <Pressable
                    onPress={() => handleSetDefault(addr.id)}
                    style={styles.setDefaultBtn}
                    hitSlop={6}
                  >
                    <Text style={styles.setDefaultText}>Set as Default</Text>
                  </Pressable>
                )}
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollContent: { paddingHorizontal: Spacing.lg, paddingTop: Spacing.md },
  formCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  formTitle: {
    fontFamily: Fonts.heading,
    fontSize: 18,
    color: Colors.primary,
    marginBottom: Spacing.md,
  },
  fieldLabel: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 12,
    color: Colors.primary,
    marginBottom: 6,
    marginTop: Spacing.sm,
  },
  presetsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  presetChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: BorderRadius.pill,
    backgroundColor: Colors.beige,
  },
  presetChipActive: {
    backgroundColor: Colors.primary,
  },
  presetText: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 12,
    color: Colors.primary,
  },
  presetTextActive: {
    color: Colors.white,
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
  textArea: {
    minHeight: 68,
    textAlignVertical: 'top',
  },
  errorText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 12,
    color: Colors.error,
    marginTop: Spacing.sm,
  },
  formActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.lg,
  },
  list: { gap: Spacing.md },
  addressCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    borderWidth: 1.5,
    borderColor: Colors.borderLight,
  },
  addressCardDefault: {
    borderColor: Colors.coral,
    backgroundColor: '#FFFAF7',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  addrLabel: {
    fontFamily: Fonts.heading,
    fontSize: 16,
    color: Colors.primary,
  },
  defaultBadge: {
    backgroundColor: Colors.coral,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BorderRadius.pill,
  },
  defaultBadgeText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 9,
    color: Colors.white,
    letterSpacing: 0.6,
  },
  iconActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBtn: { padding: 4 },
  addrStreet: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 14,
    color: Colors.primary,
    lineHeight: 20,
  },
  addrNotes: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.secondary,
    marginTop: 4,
  },
  setDefaultBtn: {
    marginTop: Spacing.md,
    alignSelf: 'flex-start',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: BorderRadius.pill,
    backgroundColor: Colors.beige,
  },
  setDefaultText: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 12,
    color: Colors.primary,
  },
});
