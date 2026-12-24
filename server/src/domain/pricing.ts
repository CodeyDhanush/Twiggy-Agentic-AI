import { FREE_DELIVERY_THRESHOLD_INR, GST_RATE } from "../config/constants.js";

export interface PricedLineInput {
  unitPrice: number;
  quantity: number;
}

export interface OrderPricingBreakdown {
  subtotal: number;
  deliveryFee: number;
  taxes: number;
  total: number;
  freeDeliveryApplied: boolean;
}

export function calculateDeliveryFee(subtotal: number, distanceKm: number): number {
  if (subtotal <= 0) return 0;
  if (subtotal >= FREE_DELIVERY_THRESHOLD_INR) return 0;
  if (distanceKm <= 3) return 25;
  if (distanceKm <= 7) return 40;
  return 55;
}

export function calculateOrderPricing(
  items: PricedLineInput[],
  distanceKm: number
): OrderPricingBreakdown {
  const subtotal = items.reduce((sum, item) => {
    const qty = Math.max(0, Math.floor(item.quantity));
    const price = Math.max(0, Math.round(item.unitPrice));
    return sum + price * qty;
  }, 0);

  const deliveryFee = calculateDeliveryFee(subtotal, distanceKm);
  const taxes = Math.round(subtotal * GST_RATE);
  const total = subtotal + deliveryFee + taxes;

  return {
    subtotal,
    deliveryFee,
    taxes,
    total,
    freeDeliveryApplied: subtotal >= FREE_DELIVERY_THRESHOLD_INR,
  };
}
