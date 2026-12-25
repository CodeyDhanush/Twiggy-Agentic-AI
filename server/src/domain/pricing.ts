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

export const CANCELLABLE_ORDER_STATUSES = ["PLACED", "ACCEPTED", "PREPARING"] as const;

export const CANCELLATION_FEE_PCT_BY_STAGE: Record<string, number> = {
  PLACED: 5, // Before restaurant accepts: 5% fee -> 95% refund
  ACCEPTED: 15, // After acceptance, before cooking: 15% fee -> 85% refund
  PREPARING: 40, // While preparing/cooking: 40% fee -> 60% refund
};

export interface CancellationRefundBreakdown {
  cancelled_from_status: "PLACED" | "ACCEPTED" | "PREPARING";
  cancellation_fee_pct: number;
  cancellation_fee: number;
  refund_amount: number;
  refund_note: string;
}

export function calculateCancellationRefund(
  total: number,
  status: string
): CancellationRefundBreakdown | null {
  const pct = CANCELLATION_FEE_PCT_BY_STAGE[status];
  if (pct === undefined) return null;
  const safeTotal = Math.max(0, Math.round(total));
  const cancellationFee = Math.round((safeTotal * pct) / 100);
  const refundAmount = Math.max(0, safeTotal - cancellationFee);
  return {
    cancelled_from_status: status as "PLACED" | "ACCEPTED" | "PREPARING",
    cancellation_fee_pct: pct,
    cancellation_fee: cancellationFee,
    refund_amount: refundAmount,
    refund_note: `Cancelled during ${status} stage: ₹${cancellationFee} (${pct}%) cancellation fee deducted. ₹${refundAmount} will be refunded.`,
  };
}

export function formatCancellationEventNote(
  reason: string,
  refund: CancellationRefundBreakdown
): string {
  return `Order cancelled during ${refund.cancelled_from_status} stage: ${reason} | fee=${refund.cancellation_fee} (${refund.cancellation_fee_pct}%) | refund=${refund.refund_amount}`;
}

export function parseCancellationEventNote(
  note: string | undefined
): CancellationRefundBreakdown | null {
  if (!note) return null;
  const m =
    /Cancelled during (PLACED|ACCEPTED|PREPARING) stage:.*\|\s*fee=(\d+)\s*\((\d+)%\)\s*\|\s*refund=(\d+)/i.exec(
      note
    );
  if (!m) return null;
  const stage = m[1].toUpperCase() as "PLACED" | "ACCEPTED" | "PREPARING";
  const cancellationFee = Number(m[2]);
  const pct = Number(m[3]);
  const refundAmount = Number(m[4]);
  return {
    cancelled_from_status: stage,
    cancellation_fee_pct: pct,
    cancellation_fee: cancellationFee,
    refund_amount: refundAmount,
    refund_note: `Cancelled during ${stage} stage: ₹${cancellationFee} (${pct}%) cancellation fee deducted. ₹${refundAmount} will be refunded.`,
  };
}
