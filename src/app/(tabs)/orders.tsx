import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  ScrollView,
  StyleSheet,
  Pressable,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { Colors, Fonts, Spacing, BorderRadius, Shadows } from '@/constants/theme';
import { EmptyState } from '@/components/EmptyState';
import { OrderCardSkeleton } from '@/components/SkeletonLoader';
import { apiGetOrders } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import type { Order } from '@/types';

export default function OrdersScreen() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    try {
      setError(null);
      const data = await apiGetOrders();
      setOrders(data);
    } catch (err: any) {
      setError(err.message || 'Unable to retrieve your order history');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchOrders();
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return Colors.success;
      case 'processing':
        return Colors.coral;
      case 'cancelled':
        return Colors.rose;
      case 'pending':
      default:
        return Colors.warning;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return 'Delivered / Ready';
      case 'processing':
        return 'Crafting in Kitchen';
      case 'cancelled':
        return 'Cancelled';
      case 'pending':
      default:
        return 'Order Received';
    }
  };

  if (!isAuthenticated) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>My Orders</Text>
        </View>
        <EmptyState
          icon="user"
          title="Sign in to view orders"
          description="Log in with your Farsly account to view your past orders, reorder favorites, and track current meal preparation."
          actionTitle="Sign In"
          onAction={() => router.push('/login')}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Orders</Text>
        <Text style={styles.subtitle}>
          {orders.length} {orders.length === 1 ? 'order' : 'orders'} placed
        </Text>
      </View>

      {loading ? (
        <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          <OrderCardSkeleton />
          <OrderCardSkeleton />
          <OrderCardSkeleton />
        </ScrollView>
      ) : error ? (
        <EmptyState
          icon="wifi-off"
          variant="error"
          title="Could Not Load Orders"
          description={error}
          actionTitle="Try Again"
          onAction={() => {
            setLoading(true);
            fetchOrders();
          }}
        />
      ) : orders.length === 0 ? (
        <EmptyState
          icon="package"
          title="No Orders Yet"
          description="You haven't placed any orders yet. Discover our organic bowls, salads, and drinks to make your first order."
          actionTitle="Explore Menu"
          onAction={() => router.push('/(tabs)/menu')}
        />
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={Colors.coral}
              colors={[Colors.coral]}
            />
          }
          renderItem={({ item }) => {
            const statusColor = getStatusColor(item.status);
            const statusLabel = getStatusLabel(item.status);

            const itemsSummary = item.items
              ?.map((i) => `${i.quantity}x ${i.name}`)
              .join(', ') || 'No item details';

            const normalizedCreatedAt = item.createdAt
              ? String(item.createdAt).includes('T')
                ? item.createdAt
                : `${String(item.createdAt).replace(' ', 'T')}Z`
              : '';
            const parsedOrderDate = normalizedCreatedAt ? new Date(normalizedCreatedAt) : new Date();
            const formattedDate = Number.isNaN(parsedOrderDate.getTime())
              ? String(item.createdAt)
              : parsedOrderDate.toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                });

            return (
              <Pressable
                onPress={() => router.push(`/order/${item.id}`)}
                style={({ pressed }) => [
                  styles.orderCard,
                  Shadows.soft,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.cardHeader}>
                  <View>
                    <Text style={styles.orderId}>{item.id}</Text>
                    <Text style={styles.orderDate}>{formattedDate}</Text>
                  </View>

                  <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
                    <Text style={styles.statusText}>{statusLabel}</Text>
                  </View>
                </View>

                <View style={styles.divider} />

                <Text style={styles.itemsSummary} numberOfLines={2}>
                  {itemsSummary}
                </Text>

                <View style={styles.cardFooter}>
                  <View style={styles.typeBadge}>
                    <Feather
                      name={item.orderType === 'Delivery' ? 'truck' : 'shopping-bag'}
                      size={12}
                      color={Colors.secondary}
                    />
                    <Text style={styles.typeText}>{item.orderType}</Text>
                  </View>

                  <View style={styles.priceContainer}>
                    <Text style={styles.priceLabel}>Total:</Text>
                    <Text style={styles.priceValue}>
                      ${Number(item.totalPrice).toFixed(2)}
                    </Text>
                    <Feather name="chevron-right" size={16} color={Colors.secondary} />
                  </View>
                </View>
              </Pressable>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  title: {
    fontFamily: Fonts.heading,
    fontSize: 26,
    color: Colors.primary,
  },
  subtitle: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.secondary,
    marginTop: 2,
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  orderCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  orderId: {
    fontFamily: Fonts.bodyBold,
    fontSize: 15,
    color: Colors.primary,
  },
  orderDate: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BorderRadius.pill,
  },
  statusText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 10,
    color: Colors.white,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginVertical: Spacing.md,
  },
  itemsSummary: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.primary,
    lineHeight: 18,
    marginBottom: Spacing.md,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.beige,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.sm,
  },
  typeText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 11,
    color: Colors.primary,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  priceLabel: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.secondary,
  },
  priceValue: {
    fontFamily: Fonts.heading,
    fontSize: 16,
    color: Colors.primary,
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
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
});
