import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { Colors, Fonts, Spacing, BorderRadius, Shadows } from '@/constants/theme';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { OrderCardSkeleton } from '@/components/SkeletonLoader';
import { apiGetOrder } from '@/services/api';
import { useCart } from '@/context/CartContext';
import type { Order } from '@/types';

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { addItem } = useCart();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reorderedNotice, setReorderedNotice] = useState(false);

  const fetchOrder = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      const data = await apiGetOrder(id);
      setOrder(data);
    } catch (err: any) {
      setError(err.message || 'Could not find order details');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  const getStepIndex = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return 2;
      case 'processing':
        return 1;
      case 'pending':
      default:
        return 0;
    }
  };

  const handleReorder = () => {
    if (!order?.items) return;
    order.items.forEach((item) => {
      addItem({
        menuItemId: item.id,
        name: item.name,
        price: item.price,
        priceFormatted: `$${item.price.toFixed(2)}`,
        quantity: item.quantity,
        image: null,
      });
    });
    setReorderedNotice(true);
    setTimeout(() => {
      setReorderedNotice(false);
      router.push('/cart');
    }, 1200);
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <PageHeader title="Order Tracking" />
        <View style={{ padding: Spacing.lg, gap: Spacing.md }}>
          <OrderCardSkeleton />
          <OrderCardSkeleton />
        </View>
      </View>
    );
  }

  if (error || !order) {
    return (
      <View style={styles.container}>
        <PageHeader title="Order Tracking" />
        <EmptyState
          icon="wifi-off"
          variant="error"
          title="Could Not Load Order"
          description={error || 'Unable to locate this order.'}
          actionTitle="Retry"
          onAction={fetchOrder}
          secondaryActionTitle="Back to Orders"
          onSecondaryAction={() => router.back()}
        />
      </View>
    );
  }

  const currentStep = getStepIndex(order.status);
  const isCancelled = order.status.toLowerCase() === 'cancelled';

  const normalizedCreatedAt = order.createdAt
    ? String(order.createdAt).includes('T')
      ? order.createdAt
      : `${String(order.createdAt).replace(' ', 'T')}Z`
    : '';

  const steps = [
    {
      title: 'Order Received',
      desc: 'Ticket sent to the kitchen',
      icon: 'check-circle' as const,
    },
    {
      title: 'Crafting in Kitchen',
      desc: 'Fresh ingredients being prepared',
      icon: 'clock' as const,
    },
    {
      title: order.orderType === 'Delivery' ? 'Delivered' : 'Ready for Pickup',
      desc: order.orderType === 'Delivery' ? 'Package arrived at door' : 'Ready at counter',
      icon: 'package' as const,
    },
  ];

  const parsedDate = normalizedCreatedAt ? new Date(normalizedCreatedAt) : new Date();
  const formattedDate = Number.isNaN(parsedDate.getTime())
    ? String(order.createdAt)
    : parsedDate.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });

  return (
    <View style={styles.container}>
      <PageHeader
        title="Order Details"
        rightAction={
          <Pressable onPress={fetchOrder} hitSlop={10}>
            <Feather name="refresh-cw" size={18} color={Colors.primary} />
          </Pressable>
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Order Header Card */}
        <View style={[styles.headerCard, Shadows.soft]}>
          <View style={styles.headerTop}>
            <Text style={styles.orderNumber}>{order.id}</Text>
            <View style={styles.badgeContainer}>
              <Text style={styles.orderTypeBadge}>{order.orderType}</Text>
            </View>
          </View>
          <Text style={styles.orderDateText}>{formattedDate}</Text>
        </View>

        {/* Visual Order Progress Tracker */}
        <View style={[styles.card, Shadows.soft]}>
          <Text style={styles.cardSectionTitle}>Order Status</Text>

          {isCancelled ? (
            <View style={{ paddingVertical: Spacing.sm }}>
              <Text style={{ fontFamily: Fonts.bodyBold, color: Colors.rose, fontSize: 15 }}>
                Order Cancelled
              </Text>
              <Text style={{ fontFamily: Fonts.body, color: Colors.secondary, fontSize: 13, marginTop: 4 }}>
                This order was cancelled and will not be prepared.
              </Text>
            </View>
          ) : (
            <View style={styles.trackerContainer}>
            {steps.map((step, idx) => {
              const isPast = idx < currentStep;
              const isCurrent = idx === currentStep;

              return (
                <View key={idx} style={styles.trackerStepRow}>
                  {/* Left Column: Icon & Line */}
                  <View style={styles.trackerLeftCol}>
                    <View
                      style={[
                        styles.trackerNode,
                        isPast && styles.trackerNodeCompleted,
                        isCurrent && styles.trackerNodeActive,
                      ]}
                    >
                      <Feather
                        name={step.icon}
                        size={14}
                        color={isPast || isCurrent ? Colors.white : Colors.secondary}
                      />
                    </View>

                    {idx < steps.length - 1 && (
                      <View
                        style={[
                          styles.trackerLine,
                          idx < currentStep && styles.trackerLineCompleted,
                        ]}
                      />
                    )}
                  </View>

                  {/* Right Column: Text Info */}
                  <View style={styles.trackerContent}>
                    <Text
                      style={[
                        styles.trackerStepTitle,
                        isCurrent && styles.trackerStepTitleActive,
                      ]}
                    >
                      {step.title}
                    </Text>
                    <Text style={styles.trackerStepDesc}>{step.desc}</Text>
                  </View>
                </View>
              );
            })}
            </View>
          )}
        </View>

        {/* Items Ordered List */}
        <View style={[styles.card, Shadows.soft]}>
          <Text style={styles.cardSectionTitle}>Items Ordered</Text>

          {order.items?.map((item, idx) => (
            <View key={idx} style={styles.itemRow}>
              <View style={styles.qtyBadge}>
                <Text style={styles.qtyText}>{item.quantity}x</Text>
              </View>
              <Text style={styles.itemName} numberOfLines={1}>
                {item.name}
              </Text>
              <Text style={styles.itemPrice}>
                ${(item.price * item.quantity).toFixed(2)}
              </Text>
            </View>
          ))}

          {order.notes ? (
            <View style={styles.notesContainer}>
              <Text style={styles.notesLabel}>Special Instructions:</Text>
              <Text style={styles.notesText}>{order.notes}</Text>
            </View>
          ) : null}
        </View>

        {/* Payment Summary */}
        <View style={[styles.card, Shadows.soft]}>
          <Text style={styles.cardSectionTitle}>Receipt Summary</Text>

          {order.items && (
            <View style={styles.receiptLineRow}>
              <Text style={styles.receiptLineLabel}>Items Subtotal</Text>
              <Text style={styles.receiptLineValue}>
                $
                {order.items
                  .reduce((sum, item) => sum + item.price * item.quantity, 0)
                  .toFixed(2)}
              </Text>
            </View>
          )}

          <View style={styles.receiptLineRow}>
            <Text style={styles.receiptLineLabel}>
              {order.orderType === 'Delivery' ? 'Delivery Fee' : 'Fulfillment Fee'}
            </Text>
            <Text style={styles.receiptLineValue}>
              {order.orderType === 'Delivery'
                ? order.items?.reduce((sum, item) => sum + item.price * item.quantity, 0) >= 30
                  ? 'FREE'
                  : '$3.00'
                : 'Free'}
            </Text>
          </View>

          <View style={styles.receiptDivider} />

          <View style={styles.receiptRow}>
            <Text style={styles.receiptLabel}>Total Billed</Text>
            <Text style={styles.receiptPrice}>
              ${Number(order.totalPrice).toFixed(2)}
            </Text>
          </View>
          <Text style={styles.receiptNotice}>
            Charged securely to your registered customer account.
          </Text>
        </View>

        {/* Actions */}
        <View style={styles.actionsContainer}>
          <Button
            title={reorderedNotice ? 'Added to Cart!' : 'Reorder These Meals'}
            onPress={handleReorder}
            variant="primary"
            size="md"
          />
          <Button
            title="Back to All Orders"
            onPress={() => router.back()}
            variant="secondary"
            size="md"
          />
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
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
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.secondary,
    marginTop: Spacing.md,
  },
  headerCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderNumber: {
    fontFamily: Fonts.heading,
    fontSize: 22,
    color: Colors.primary,
  },
  badgeContainer: {
    backgroundColor: Colors.beige,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BorderRadius.pill,
  },
  orderTypeBadge: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 11,
    color: Colors.primary,
  },
  orderDateText: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 4,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  cardSectionTitle: {
    fontFamily: Fonts.heading,
    fontSize: 16,
    color: Colors.primary,
    marginBottom: Spacing.md,
  },
  trackerContainer: {
    paddingVertical: Spacing.xs,
  },
  trackerStepRow: {
    flexDirection: 'row',
    minHeight: 58,
  },
  trackerLeftCol: {
    alignItems: 'center',
    width: 32,
    marginRight: Spacing.md,
  },
  trackerNode: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.beige,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trackerNodeActive: {
    backgroundColor: Colors.coral,
  },
  trackerNodeCompleted: {
    backgroundColor: Colors.success,
  },
  trackerLine: {
    width: 2,
    flex: 1,
    backgroundColor: Colors.border,
    marginVertical: 4,
  },
  trackerLineCompleted: {
    backgroundColor: Colors.success,
  },
  trackerContent: {
    flex: 1,
    paddingTop: 4,
  },
  trackerStepTitle: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 14,
    color: Colors.secondary,
  },
  trackerStepTitleActive: {
    fontFamily: Fonts.bodyBold,
    color: Colors.primary,
  },
  trackerStepDesc: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  qtyBadge: {
    backgroundColor: Colors.beige,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
    marginRight: 8,
  },
  qtyText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 11,
    color: Colors.primary,
  },
  itemName: {
    flex: 1,
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.primary,
  },
  itemPrice: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 13,
    color: Colors.primary,
  },
  notesContainer: {
    backgroundColor: Colors.beige,
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.sm,
  },
  notesLabel: {
    fontFamily: Fonts.bodyBold,
    fontSize: 11,
    color: Colors.primary,
  },
  notesText: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.primary,
    marginTop: 2,
  },
  receiptLineRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  receiptLineLabel: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.secondary,
  },
  receiptLineValue: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 13,
    color: Colors.primary,
  },
  receiptDivider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginVertical: Spacing.sm,
  },
  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  receiptLabel: {
    fontFamily: Fonts.heading,
    fontSize: 16,
    color: Colors.primary,
  },
  receiptPrice: {
    fontFamily: Fonts.heading,
    fontSize: 20,
    color: Colors.coral,
  },
  receiptNotice: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.secondary,
  },
  actionsContainer: {
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
});
