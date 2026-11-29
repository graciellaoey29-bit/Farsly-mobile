import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput,
  Pressable,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { Colors, Fonts, Spacing, BorderRadius, Shadows } from '@/constants/theme';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/Button';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { apiCreateOrder, apiValidatePromo } from '@/services/api';
import {
  calculateDeliveryFee,
  isFreeDeliveryEligible,
} from '@/constants/config';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Order } from '@/types';

export default function CheckoutScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{
    orderType?: string;
    notes?: string;
  }>();

  const {
    items,
    clearCart,
    subtotal,
    formattedSubtotal,
    appliedPromo,
    applyPromo,
    clearPromo,
    promoDiscount,
  } = useCart();
  const { user } = useAuth();

  const orderType = params.orderType || 'Delivery';
  const notes = params.notes || '';

  // Match backend calculation: items subtotal - promo discount + delivery fee (free >= $30)
  const deliveryFee = calculateDeliveryFee(orderType, subtotal);
  const eligibleForFreeDelivery = isFreeDeliveryEligible(subtotal);
  const finalTotal = Math.max(0, subtotal - promoDiscount + deliveryFee);
  const formattedFinalTotal = `$${finalTotal.toFixed(2)}`;

  const [promoCodeInput, setPromoCodeInput] = useState(appliedPromo?.code || '');
  const [promoStatus, setPromoStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [validatingPromo, setValidatingPromo] = useState(false);
  const [loading, setLoading] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleApplyPromo = async () => {
    const code = promoCodeInput.trim().toUpperCase();
    if (!code) return;
    try {
      setValidatingPromo(true);
      setPromoStatus(null);
      const res = await apiValidatePromo(code, subtotal);
      applyPromo(res.promo);
      setPromoStatus({ type: 'success', text: `Promo ${res.promo.code} applied (-$${res.discountAmount.toFixed(2)})` });
    } catch (err: any) {
      setPromoStatus({ type: 'error', text: err.message || 'Invalid promo code.' });
    } finally {
      setValidatingPromo(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (items.length === 0) {
      Alert.alert('Empty Bag', 'Please add items to your bag before checking out.');
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    try {
      // Map cart items to backend format: { menuItemId, quantity }
      const payloadItems = items.map((i) => ({
        menuItemId: i.menuItemId,
        quantity: i.quantity,
      }));

      const newOrder = await apiCreateOrder({
        items: payloadItems,
        orderType,
        notes,
        promoCode: appliedPromo?.code,
      });

      // Clear the local cart on success
      clearCart();
      setCreatedOrder(newOrder);
    } catch (err: any) {
      setErrorMessage(
        err.message || 'We could not process your order. Please check your connection and try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  // SUCCESS STATE
  if (createdOrder) {
    return (
      <View style={styles.container}>
        <PageHeader title="Order Confirmed" showBack={false} />
        <ScrollView
          contentContainerStyle={styles.successContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.successIconCircle}>
            <Feather name="check" size={38} color={Colors.white} />
          </View>

          <Text style={styles.successHeadline}>Thank you for your order!</Text>
          <Text style={styles.successSubhead}>
            Your fresh, thoughtfully prepared bowl is being crafted by our culinary team.
          </Text>

          {/* Order Details Card */}
          <View style={[styles.successCard, Shadows.card]}>
            <View style={styles.successRow}>
              <Text style={styles.successCardLabel}>Order ID</Text>
              <Text style={styles.orderIdBadge}>{createdOrder.id}</Text>
            </View>

            <View style={styles.successRow}>
              <Text style={styles.successCardLabel}>Estimated Time</Text>
              <Text style={styles.successCardValue}>20 - 30 minutes</Text>
            </View>

            <View style={styles.successRow}>
              <Text style={styles.successCardLabel}>Fulfillment</Text>
              <Text style={styles.successCardValue}>{createdOrder.orderType}</Text>
            </View>

            <View style={styles.successRow}>
              <Text style={styles.successCardLabel}>Total Paid</Text>
              <Text style={styles.successCardPrice}>
                ${Number(createdOrder.totalPrice).toFixed(2)}
              </Text>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.successActions}>
            <Button
              title="Track Order Status"
              onPress={() => router.replace(`/order/${createdOrder.id}`)}
              variant="primary"
              size="lg"
            />
            <Button
              title="Return to Home"
              onPress={() => router.replace('/(tabs)')}
              variant="secondary"
              size="md"
            />
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <PageHeader title="Review & Confirm" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Customer Information Card */}
        <View style={[styles.card, Shadows.soft]}>
          <View style={styles.cardHeader}>
            <Feather name="user" size={18} color={Colors.primary} />
            <Text style={styles.cardTitle}>Customer Information</Text>
          </View>
          <Text style={styles.userName}>{user?.name || 'Valued Guest'}</Text>
          <Text style={styles.userEmail}>{user?.email}</Text>
        </View>

        {/* Fulfillment Method Card */}
        <View style={[styles.card, Shadows.soft]}>
          <View style={styles.cardHeader}>
            <Feather
              name={orderType === 'Delivery' ? 'truck' : 'shopping-bag'}
              size={18}
              color={Colors.primary}
            />
            <Text style={styles.cardTitle}>{orderType} Details</Text>
          </View>
          <Text style={styles.orderTypeDesc}>
            {orderType === 'Delivery'
              ? 'Hand-delivered to your door in eco-friendly packaging.'
              : 'Pick up at Farsly Kitchen counter when ready.'}
          </Text>

          {orderType === 'Delivery' && (
            <View style={styles.deliveryPromoStatus}>
              <Feather
                name={eligibleForFreeDelivery ? 'check-circle' : 'info'}
                size={14}
                color={eligibleForFreeDelivery ? Colors.success : Colors.secondary}
              />
              <Text
                style={[
                  styles.deliveryPromoStatusText,
                  eligibleForFreeDelivery && styles.deliveryPromoStatusTextSuccess,
                ]}
              >
                {eligibleForFreeDelivery
                  ? 'Free Delivery promotion applied to this order!'
                  : 'Standard delivery fee ($3.00) applies.'}
              </Text>
            </View>
          )}

          {notes ? (
            <View style={styles.notesBox}>
              <Text style={styles.notesLabel}>Notes for Kitchen / Courier:</Text>
              <Text style={styles.notesText}>{notes}</Text>
            </View>
          ) : null}
        </View>

        {/* Selected Items Breakdown */}
        <View style={[styles.card, Shadows.soft]}>
          <View style={styles.cardHeader}>
            <Feather name="list" size={18} color={Colors.primary} />
            <Text style={styles.cardTitle}>Items ({items.length})</Text>
          </View>

          {items.map((item) => (
            <View key={item.menuItemId} style={styles.itemRow}>
              <View style={styles.itemQuantityBadge}>
                <Text style={styles.itemQuantityText}>{item.quantity}x</Text>
              </View>
              <View style={styles.itemTextContainer}>
                <Text style={styles.itemRowName} numberOfLines={1}>
                  {item.name}
                </Text>
                {item.customIngredients && item.customIngredients.length > 0 && (
                  <Text style={styles.customSummary} numberOfLines={1}>
                    {item.customIngredients.join(', ')}
                  </Text>
                )}
              </View>
              <Text style={styles.itemRowPrice}>
                ${(item.price * item.quantity).toFixed(2)}
              </Text>
            </View>
          ))}
        </View>

        {/* Promo / Voucher Code */}
        <View style={[styles.card, Shadows.soft]}>
          <View style={styles.cardHeader}>
            <Feather name="tag" size={18} color={Colors.primary} />
            <Text style={styles.cardTitle}>Promo / Farrel Voucher</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <TextInput
              style={{
                flex: 1,
                backgroundColor: Colors.surfaceSubtle,
                borderWidth: 1,
                borderColor: Colors.border,
                borderRadius: BorderRadius.md,
                paddingHorizontal: Spacing.md,
                paddingVertical: 10,
                fontFamily: Fonts.bodySemiBold,
                fontSize: 13,
                color: Colors.primary,
              }}
              value={promoCodeInput}
              onChangeText={(t) => setPromoCodeInput(t.toUpperCase())}
              autoCapitalize="characters"
              placeholder="FARREL10 or SURPRISE15"
              placeholderTextColor={Colors.textLight}
            />
            {appliedPromo ? (
              <Pressable
                onPress={() => {
                  clearPromo();
                  setPromoCodeInput('');
                  setPromoStatus(null);
                }}
                style={{
                  paddingHorizontal: 14,
                  paddingVertical: 10,
                  borderRadius: BorderRadius.md,
                  backgroundColor: Colors.beige,
                }}
              >
                <Text style={{ fontFamily: Fonts.bodySemiBold, fontSize: 12, color: Colors.primary }}>
                  Remove
                </Text>
              </Pressable>
            ) : (
              <Pressable
                onPress={handleApplyPromo}
                disabled={validatingPromo || !promoCodeInput.trim()}
                style={{
                  paddingHorizontal: 16,
                  paddingVertical: 10,
                  borderRadius: BorderRadius.md,
                  backgroundColor: Colors.primary,
                  opacity: validatingPromo || !promoCodeInput.trim() ? 0.5 : 1,
                }}
              >
                <Text style={{ fontFamily: Fonts.bodySemiBold, fontSize: 12, color: Colors.white }}>
                  {validatingPromo ? '...' : 'Apply'}
                </Text>
              </Pressable>
            )}
          </View>
          {appliedPromo && !promoStatus && (
            <Text style={{ fontFamily: Fonts.bodySemiBold, fontSize: 12, color: Colors.success, marginTop: 6 }}>
              {appliedPromo.code} active (-${promoDiscount.toFixed(2)})
            </Text>
          )}
          {promoStatus && (
            <Text
              style={{
                fontFamily: Fonts.bodySemiBold,
                fontSize: 12,
                color: promoStatus.type === 'success' ? Colors.success : Colors.error,
                marginTop: 6,
              }}
            >
              {promoStatus.text}
            </Text>
          )}
        </View>

        {/* Pricing Summary */}
        <View style={[styles.card, Shadows.soft]}>
          <View style={styles.cardHeader}>
            <Feather name="credit-card" size={18} color={Colors.primary} />
            <Text style={styles.cardTitle}>Payment Summary</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryValue}>{formattedSubtotal}</Text>
          </View>

          {promoDiscount > 0 && (
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: Colors.success }]}>
                Promo ({appliedPromo?.code})
              </Text>
              <Text style={[styles.summaryValue, { color: Colors.success }]}>
                -${promoDiscount.toFixed(2)}
              </Text>
            </View>
          )}

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>
              {orderType === 'Delivery' ? 'Delivery Fee' : 'Pickup Fee'}
            </Text>
            <View style={styles.deliveryFeeRow}>
              {orderType === 'Delivery' && eligibleForFreeDelivery && (
                <Text style={styles.strikethroughFee}>$3.00</Text>
              )}
              <Text
                style={[
                  styles.summaryValue,
                  orderType === 'Delivery' && eligibleForFreeDelivery && styles.freeSuccessText,
                ]}
              >
                {deliveryFee === 0 ? 'FREE' : `$${deliveryFee.toFixed(2)}`}
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.summaryRow}>
            <Text style={styles.totalLabel}>Total Due</Text>
            <Text style={styles.totalValue}>{formattedFinalTotal}</Text>
          </View>
        </View>

        {/* Error Notice */}
        {errorMessage && (
          <View style={styles.errorBox}>
            <Feather name="alert-circle" size={18} color={Colors.rose} />
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        )}

        <View style={{ height: 110 }} />
      </ScrollView>

      {/* Fixed Confirm Button */}
      <View
        style={[
          styles.bottomBar,
          Shadows.floating,
          { paddingBottom: Math.max(insets.bottom, 12) },
        ]}
      >
        <Button
          title={loading ? 'Processing Order...' : `Confirm & Place Order • ${formattedFinalTotal}`}
          onPress={handlePlaceOrder}
          variant="primary"
          size="lg"
          loading={loading}
          style={styles.confirmBtn}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: Spacing.md,
  },
  cardTitle: {
    fontFamily: Fonts.heading,
    fontSize: 16,
    color: Colors.primary,
  },
  userName: {
    fontFamily: Fonts.bodyBold,
    fontSize: 14,
    color: Colors.primary,
  },
  userEmail: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.secondary,
    marginTop: 2,
  },
  orderTypeDesc: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.secondary,
    lineHeight: 18,
  },
  deliveryPromoStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.beige,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: BorderRadius.sm,
    marginTop: 8,
  },
  deliveryPromoStatusText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 12,
    color: Colors.secondary,
  },
  deliveryPromoStatusTextSuccess: {
    color: Colors.success,
    fontFamily: Fonts.bodyBold,
  },
  notesBox: {
    marginTop: Spacing.md,
    padding: Spacing.sm,
    backgroundColor: Colors.beige,
    borderRadius: BorderRadius.md,
  },
  notesLabel: {
    fontFamily: Fonts.bodyBold,
    fontSize: 11,
    color: Colors.primary,
    marginBottom: 2,
  },
  notesText: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.primary,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  itemQuantityBadge: {
    backgroundColor: Colors.beige,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
    marginRight: 8,
  },
  itemQuantityText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 11,
    color: Colors.primary,
  },
  itemTextContainer: {
    flex: 1,
    marginRight: 8,
  },
  itemRowName: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.primary,
  },
  customSummary: {
    fontFamily: Fonts.body,
    fontSize: 10,
    color: Colors.coral,
    marginTop: 1,
  },
  itemRowPrice: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 13,
    color: Colors.primary,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  summaryLabel: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.secondary,
  },
  summaryValue: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 13,
    color: Colors.primary,
  },
  deliveryFeeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  strikethroughFee: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.textMuted,
    textDecorationLine: 'line-through',
  },
  freeSuccessText: {
    color: Colors.success,
    fontFamily: Fonts.bodyBold,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.sm,
  },
  totalLabel: {
    fontFamily: Fonts.heading,
    fontSize: 16,
    color: Colors.primary,
  },
  totalValue: {
    fontFamily: Fonts.heading,
    fontSize: 20,
    color: Colors.coral,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FDECEC',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
  },
  errorText: {
    flex: 1,
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.rose,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  confirmBtn: {
    width: '100%',
  },
  successContent: {
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xxl,
    paddingBottom: Spacing.xxl,
  },
  successIconCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: Colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
    ...Shadows.soft,
  },
  successHeadline: {
    fontFamily: Fonts.heading,
    fontSize: 24,
    color: Colors.primary,
    textAlign: 'center',
    marginBottom: Spacing.xs,
  },
  successSubhead: {
    fontFamily: Fonts.body,
    fontSize: 14,
    color: Colors.secondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: Spacing.xl,
  },
  successCard: {
    width: '100%',
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  successRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.borderLight,
  },
  successCardLabel: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.secondary,
  },
  successCardValue: {
    fontFamily: Fonts.bodyBold,
    fontSize: 13,
    color: Colors.primary,
  },
  orderIdBadge: {
    fontFamily: Fonts.bodyBold,
    fontSize: 13,
    color: Colors.coral,
  },
  successCardPrice: {
    fontFamily: Fonts.heading,
    fontSize: 17,
    color: Colors.primary,
  },
  successActions: {
    width: '100%',
    gap: Spacing.md,
  },
});
