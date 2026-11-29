import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  Pressable,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { Colors, Fonts, Spacing, BorderRadius, Shadows } from '@/constants/theme';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { getFoodImage } from '@/utils/imageHelper';
import {
  calculateDeliveryFee,
  isFreeDeliveryEligible,
  getAmountToFreeDelivery,
  DeliveryConfig,
} from '@/constants/config';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function CartScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { items, updateQuantity, removeItem, clearCart, subtotal, formattedSubtotal } = useCart();
  const { isAuthenticated } = useAuth();

  const [orderType, setOrderType] = useState<'Delivery' | 'Pickup'>('Delivery');
  const [notes, setNotes] = useState('');

  // Calculate delivery fee using centralized business rule
  const deliveryFee = calculateDeliveryFee(orderType, subtotal);
  const eligibleForFreeDelivery = isFreeDeliveryEligible(subtotal);
  const amountToFreeDelivery = getAmountToFreeDelivery(subtotal);
  const freeDeliveryProgress = Math.min(1, subtotal / DeliveryConfig.FREE_DELIVERY_THRESHOLD);

  const tax = 0;
  const finalTotal = subtotal > 0 ? subtotal + deliveryFee : 0;
  const formattedFinalTotal = `$${finalTotal.toFixed(2)}`;

  const handleProceedToCheckout = () => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    router.push({
      pathname: '/checkout',
      params: {
        orderType,
        notes,
        deliveryFee: deliveryFee.toFixed(2),
        tax: tax.toFixed(2),
        finalTotal: finalTotal.toFixed(2),
        subtotal: subtotal.toFixed(2),
      },
    });
  };

  if (items.length === 0) {
    return (
      <View style={styles.container}>
        <PageHeader title="Your Bag" />
        <EmptyState
          icon="shopping-bag"
          title="Your Bag is Empty"
          description="Add something fresh to your bag and it'll appear here. Explore our handcrafted bowls and salads."
          actionTitle="Browse Menu"
          onAction={() => router.push('/(tabs)/menu')}
        />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <PageHeader
        title="Your Bag"
        rightAction={
          <Pressable onPress={clearCart} hitSlop={8}>
            <Text style={styles.clearCartText}>Clear</Text>
          </Pressable>
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* FREE DELIVERY PROMOTION BANNER */}
        {orderType === 'Delivery' && (
          <View style={[styles.freeDeliveryBanner, Shadows.soft]}>
            <View style={styles.freeDeliveryTop}>
              <View style={styles.freeDeliveryBadge}>
                <Feather
                  name={eligibleForFreeDelivery ? 'check-circle' : 'truck'}
                  size={14}
                  color={eligibleForFreeDelivery ? Colors.success : Colors.coral}
                />
                <Text
                  style={[
                    styles.freeDeliveryBadgeText,
                    eligibleForFreeDelivery && styles.freeDeliveryBadgeTextSuccess,
                  ]}
                >
                  {eligibleForFreeDelivery ? 'FREE DELIVERY UNLOCKED' : 'FREE DELIVERY PROMO'}
                </Text>
              </View>
              <Text style={styles.freeDeliveryThreshold}>
                Orders over ${DeliveryConfig.FREE_DELIVERY_THRESHOLD.toFixed(0)}
              </Text>
            </View>

            {eligibleForFreeDelivery ? (
              <Text style={styles.freeDeliveryMsgSuccess}>
                You are eligible for free delivery!
              </Text>
            ) : (
              <>
                <Text style={styles.freeDeliveryMsgPending}>
                  Add <Text style={styles.freeDeliveryHighlight}>${amountToFreeDelivery.toFixed(2)}</Text> more to unlock free delivery.
                </Text>
                {/* Progress bar */}
                <View style={styles.progressBarTrack}>
                  <View
                    style={[
                      styles.progressBarFill,
                      { width: `${Math.round(freeDeliveryProgress * 100)}%` },
                    ]}
                  />
                </View>
              </>
            )}
          </View>
        )}

        {/* Cart Item Listing */}
        <View style={styles.itemsSection}>
          {items.map((item) => {
            const lineTotal = `$${(item.price * item.quantity).toFixed(2)}`;
            const imageSource = getFoodImage(item.image, item.menuItemId);

            return (
              <View key={item.menuItemId} style={[styles.itemCard, Shadows.soft]}>
                <Image source={imageSource} style={styles.itemImage} resizeMode="cover" />

                <View style={styles.itemInfo}>
                  <View style={styles.itemHeader}>
                    <Text style={styles.itemName} numberOfLines={1}>
                      {item.name}
                    </Text>
                    <Pressable
                      onPress={() => removeItem(item.menuItemId)}
                      hitSlop={8}
                    >
                      <Feather name="trash-2" size={16} color={Colors.rose} />
                    </Pressable>
                  </View>

                  <Text style={styles.itemUnitPrice}>{item.priceFormatted} each</Text>

                  {item.customIngredients && item.customIngredients.length > 0 && (
                    <Text style={styles.customSummary} numberOfLines={2}>
                      {item.customIngredients.join(' • ')}
                    </Text>
                  )}

                  <View style={styles.itemFooter}>
                    {/* Quantity controls */}
                    <View style={styles.qtyControl}>
                      <Pressable
                        onPress={() => updateQuantity(item.menuItemId, item.quantity - 1)}
                        style={styles.qtyBtn}
                        hitSlop={6}
                      >
                        <Feather name="minus" size={14} color={Colors.primary} />
                      </Pressable>
                      <Text style={styles.qtyNumber}>{item.quantity}</Text>
                      <Pressable
                        onPress={() => updateQuantity(item.menuItemId, item.quantity + 1)}
                        style={styles.qtyBtn}
                        hitSlop={6}
                      >
                        <Feather name="plus" size={14} color={Colors.primary} />
                      </Pressable>
                    </View>

                    <Text style={styles.lineTotal}>{lineTotal}</Text>
                  </View>
                </View>
              </View>
            );
          })}
        </View>

        {/* Fulfillment Method Toggle */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Fulfillment Method</Text>
          <View style={styles.orderTypeContainer}>
            <Pressable
              onPress={() => setOrderType('Delivery')}
              style={[
                styles.orderTypeButton,
                orderType === 'Delivery' && styles.orderTypeButtonActive,
              ]}
            >
              <Feather
                name="truck"
                size={16}
                color={orderType === 'Delivery' ? Colors.white : Colors.primary}
              />
              <Text
                style={[
                  styles.orderTypeText,
                  orderType === 'Delivery' && styles.orderTypeTextActive,
                ]}
              >
                Delivery {eligibleForFreeDelivery ? '(Free)' : '($3.00)'}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setOrderType('Pickup')}
              style={[
                styles.orderTypeButton,
                orderType === 'Pickup' && styles.orderTypeButtonActive,
              ]}
            >
              <Feather
                name="shopping-bag"
                size={16}
                color={orderType === 'Pickup' ? Colors.white : Colors.primary}
              />
              <Text
                style={[
                  styles.orderTypeText,
                  orderType === 'Pickup' && styles.orderTypeTextActive,
                ]}
              >
                Pickup (Free)
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Special Instructions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Special Instructions</Text>
          <TextInput
            style={styles.notesInput}
            value={notes}
            onChangeText={setNotes}
            placeholder="Add notes for the kitchen, dietary allergies, or delivery gate code..."
            placeholderTextColor={Colors.textMuted}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
          />
        </View>

        {/* Order Summary */}
        <View style={[styles.summaryCard, Shadows.soft]}>
          <Text style={styles.summaryTitle}>Order Summary</Text>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryValue}>{formattedSubtotal}</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>
              {orderType === 'Delivery' ? 'Delivery Fee' : 'Pickup Fee'}
            </Text>
            <View style={styles.deliveryFeeContainer}>
              {orderType === 'Delivery' && eligibleForFreeDelivery && (
                <Text style={styles.originalFeeStrikethrough}>$3.00</Text>
              )}
              <Text
                style={[
                  styles.summaryValue,
                  orderType === 'Delivery' && eligibleForFreeDelivery && styles.freeDeliverySuccessText,
                ]}
              >
                {deliveryFee === 0 ? 'FREE' : `$${deliveryFee.toFixed(2)}`}
              </Text>
            </View>
          </View>

          <View style={styles.summaryDivider} />

          <View style={styles.summaryRow}>
            <Text style={styles.summaryTotalLabel}>Estimated Total</Text>
            <Text style={styles.summaryTotalValue}>{formattedFinalTotal}</Text>
          </View>
        </View>

        <View style={{ height: 110 }} />
      </ScrollView>

      {/* Checkout Bottom Bar */}
      <View
        style={[
          styles.bottomBar,
          Shadows.floating,
          { paddingBottom: Math.max(insets.bottom, 12) },
        ]}
      >
        <Button
          title={`Proceed to Checkout • ${formattedFinalTotal}`}
          onPress={handleProceedToCheckout}
          variant="primary"
          size="lg"
          style={styles.checkoutBtn}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  clearCartText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 13,
    color: Colors.rose,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
  },
  freeDeliveryBanner: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  freeDeliveryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  freeDeliveryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  freeDeliveryBadgeText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 11,
    color: Colors.coral,
    letterSpacing: 0.8,
  },
  freeDeliveryBadgeTextSuccess: {
    color: Colors.success,
  },
  freeDeliveryThreshold: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.secondary,
  },
  freeDeliveryMsgSuccess: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 13,
    color: Colors.success,
    marginTop: 2,
  },
  freeDeliveryMsgPending: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.primary,
    marginTop: 2,
  },
  freeDeliveryHighlight: {
    fontFamily: Fonts.bodyBold,
    color: Colors.coral,
  },
  progressBarTrack: {
    height: 6,
    backgroundColor: Colors.beige,
    borderRadius: 3,
    overflow: 'hidden',
    marginTop: 8,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.coral,
    borderRadius: 3,
  },
  itemsSection: {
    marginBottom: Spacing.lg,
  },
  itemCard: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  itemImage: {
    width: 76,
    height: 76,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.beige,
  },
  itemInfo: {
    flex: 1,
    marginLeft: Spacing.md,
    justifyContent: 'space-between',
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemName: {
    fontFamily: Fonts.heading,
    fontSize: 16,
    color: Colors.primary,
    flex: 1,
    marginRight: 6,
  },
  itemUnitPrice: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.secondary,
    marginTop: 2,
  },
  customSummary: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.coral,
    marginTop: 3,
    lineHeight: 15,
  },
  itemFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.xs,
  },
  qtyControl: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.beige,
    borderRadius: BorderRadius.pill,
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  qtyBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyNumber: {
    fontFamily: Fonts.bodyBold,
    fontSize: 13,
    color: Colors.primary,
    minWidth: 20,
    textAlign: 'center',
  },
  lineTotal: {
    fontFamily: Fonts.bodyBold,
    fontSize: 15,
    color: Colors.primary,
  },
  section: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontFamily: Fonts.heading,
    fontSize: 16,
    color: Colors.primary,
    marginBottom: Spacing.sm,
  },
  orderTypeContainer: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  orderTypeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.white,
    paddingVertical: 12,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  orderTypeButtonActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  orderTypeText: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 13,
    color: Colors.primary,
  },
  orderTypeTextActive: {
    color: Colors.white,
  },
  notesInput: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.primary,
    minHeight: 74,
  },
  summaryCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    marginBottom: Spacing.lg,
  },
  summaryTitle: {
    fontFamily: Fonts.heading,
    fontSize: 18,
    color: Colors.primary,
    marginBottom: Spacing.md,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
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
  deliveryFeeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  originalFeeStrikethrough: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.textMuted,
    textDecorationLine: 'line-through',
  },
  freeDeliverySuccessText: {
    color: Colors.success,
    fontFamily: Fonts.bodyBold,
  },
  summaryDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.sm,
  },
  summaryTotalLabel: {
    fontFamily: Fonts.heading,
    fontSize: 16,
    color: Colors.primary,
  },
  summaryTotalValue: {
    fontFamily: Fonts.heading,
    fontSize: 20,
    color: Colors.coral,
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
  checkoutBtn: {
    width: '100%',
  },
});
