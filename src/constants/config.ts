/**
 * Centralized Farsly Application Configuration & Business Rules
 */

export const DeliveryConfig = {
  // Free delivery threshold: orders of $30.00 or more get free delivery
  FREE_DELIVERY_THRESHOLD: 30.0,

  // Standard delivery fee for orders below threshold
  STANDARD_DELIVERY_FEE: 3.0,

  // Pickup is always free
  PICKUP_FEE: 0.0,

  // Estimated tax rate (8%)
  ESTIMATED_TAX_RATE: 0.08,
};

/**
 * Calculates delivery fee based on order type and subtotal
 */
export function calculateDeliveryFee(orderType: string, subtotal: number): number {
  if (orderType.toLowerCase() !== 'delivery') {
    return DeliveryConfig.PICKUP_FEE;
  }
  return subtotal >= DeliveryConfig.FREE_DELIVERY_THRESHOLD
    ? 0.0
    : DeliveryConfig.STANDARD_DELIVERY_FEE;
}

/**
 * Checks if the order is eligible for free delivery
 */
export function isFreeDeliveryEligible(subtotal: number): boolean {
  return subtotal >= DeliveryConfig.FREE_DELIVERY_THRESHOLD;
}

/**
 * Returns the remaining amount needed to qualify for free delivery
 */
export function getAmountToFreeDelivery(subtotal: number): number {
  const remaining = DeliveryConfig.FREE_DELIVERY_THRESHOLD - subtotal;
  return remaining > 0 ? Number(remaining.toFixed(2)) : 0;
}
