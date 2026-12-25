import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  Lock,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import type { OrderPreview } from "../types";
import { DietBadge } from "./DietBadge";
import { Button, EmptyState, Modal } from "./ui/Primitives";

const FREE_DELIVERY_GOAL = 500;

export const CartPanel: React.FC<{ onCheckoutSuccess?: () => void }> = ({
  onCheckoutSuccess,
}) => {
  const { cart, setCart, refreshCart } = useAuth();
  const navigate = useNavigate();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [preview, setPreview] = useState<OrderPreview | null>(null);
  const [highValueAck, setHighValueAck] = useState(false);
  const [placing, setPlacing] = useState(false);

  const updateQty = async (dishId: string, nextQty: number) => {
    setError(null);
    setBusyId(dishId);
    try {
      const updated = await api.updateCartItem({
        dish_id: dishId,
        quantity: Math.max(1, nextQty),
        action: nextQty <= 0 ? "remove" : "set",
      });
      setCart(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update cart.");
    } finally {
      setBusyId(null);
    }
  };

  const clearAll = async () => {
    setError(null);
    setBusyId("__clear__");
    try {
      const updated = await api.clearCart();
      setCart(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not clear cart.");
    } finally {
      setBusyId(null);
    }
  };

  const openOrderPreview = async () => {
    setError(null);
    setHighValueAck(false);
    setPreviewLoading(true);
    setPreviewOpen(true);
    try {
      const p = await api.previewOrder();
      setPreview(p);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not preview order.");
      setPreviewOpen(false);
    } finally {
      setPreviewLoading(false);
    }
  };

  const confirmAndPlace = async () => {
    if (!preview) return;
    setError(null);
    setPlacing(true);
    try {
      const order = await api.placeOrder({
        confirmation_id: preview.confirmation_id,
        ...(preview.high_value_confirmation_required
          ? { confirm_high_value: highValueAck }
          : {}),
      });
      await refreshCart();
      setPreviewOpen(false);
      setPreview(null);
      onCheckoutSuccess?.();
      navigate(`/orders?latest=${order.order_id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Order placement failed.");
    } finally {
      setPlacing(false);
    }
  };

  if (!cart || cart.items.length === 0) {
    return (
      <div className="flex h-full items-center justify-center">
        <EmptyState
          icon={<ShoppingBag className="h-5 w-5" />}
          title="Your cart is empty"
          description="Ask Genie for recommendations or browse a kitchen menu to start building your meal."
          action={
            <Button variant="secondary" size="sm" onClick={() => navigate("/discover")}>
              Explore kitchens
            </Button>
          }
        />
      </div>
    );
  }

  const remainingForFree = Math.max(0, FREE_DELIVERY_GOAL - cart.subtotal);
  const freePct = Math.min(100, Math.round((cart.subtotal / FREE_DELIVERY_GOAL) * 100));

  return (
    <>
      <div className="flex h-full flex-col">
        <div className="border-b border-border px-5 py-4 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-heading text-sm font-bold text-charcoal">Live cart</h3>
              <span className="rounded-full bg-sage-100 px-2 py-0.5 text-[10px] font-semibold text-forest-800 tabular-nums">
                {cart.item_count} {cart.item_count === 1 ? "item" : "items"}
              </span>
            </div>
            {cart.restaurant && (
              <p className="text-xs text-charcoal-500 truncate mt-0.5">{cart.restaurant.name}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => void clearAll()}
            disabled={busyId === "__clear__"}
            aria-label="Clear cart"
            className="rounded-lg p-1.5 text-charcoal-500 hover:bg-red-50 hover:text-red-600 transition"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>

        <div className="px-5 py-2.5 bg-sage-50 border-b border-border">
          <p className="text-[11px] font-medium text-forest-800">
            {remainingForFree === 0
              ? "Free delivery unlocked"
              : `Add ₹${remainingForFree} more for free delivery`}
          </p>
          <div className="mt-1.5 h-1 w-full rounded-full bg-forest-100 overflow-hidden">
            <motion.div
              initial={false}
              animate={{ width: `${freePct}%` }}
              transition={{ duration: 0.35 }}
              className="h-full rounded-full bg-forest-800"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-thin px-5 py-3 divide-y divide-border/70">
          {error && (
            <div className="mb-3 rounded-xl border border-red-200 bg-red-50 p-2.5 text-xs text-red-700">
              {error}
            </div>
          )}

          <AnimatePresence initial={false}>
            {cart.items.map((item) => (
              <motion.div
                key={item.dish_id}
                layout
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="py-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <DietBadge diet={item.veg_type} jain={item.jain_friendly} compact />
                    <p className="text-[13px] font-medium text-charcoal truncate">{item.name}</p>
                  </div>
                  <p className="mt-0.5 text-xs text-charcoal-500 tabular-nums">
                    ₹{item.unit_price} × {item.quantity} ={" "}
                    <span className="font-semibold text-charcoal">₹{item.line_total}</span>
                  </p>
                </div>

                <div className="inline-flex items-center rounded-lg border border-border bg-white shrink-0">
                  <button
                    type="button"
                    disabled={busyId === item.dish_id}
                    onClick={() => void updateQty(item.dish_id, item.quantity - 1)}
                    aria-label={`Decrease quantity of ${item.name}`}
                    className="p-1.5 text-charcoal-600 hover:bg-sage-100 rounded-l-lg disabled:opacity-40 transition"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="min-w-[20px] text-center text-xs font-semibold text-forest-800 tabular-nums">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    disabled={busyId === item.dish_id}
                    onClick={() => void updateQty(item.dish_id, item.quantity + 1)}
                    aria-label={`Increase quantity of ${item.name}`}
                    className="p-1.5 text-forest-800 hover:bg-sage-100 rounded-r-lg disabled:opacity-40 transition"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {cart.warnings.length > 0 && (
            <div className="pt-3 space-y-2">
              {cart.warnings.map((w, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2 rounded-xl border border-amber-200 bg-peach/60 p-2.5 text-[11px] text-charcoal"
                >
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5 text-tangerine-700" />
                  <span>{w}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-border bg-ivory p-5 space-y-3">
          <div className="flex items-center justify-between text-xs text-charcoal-500">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-forest-700" /> Delivery ETA
            </span>
            <span className="font-semibold text-charcoal tabular-nums">
              ~{cart.estimated_eta_minutes} mins ({cart.distance_km} km)
            </span>
          </div>

          <div className="space-y-1.5 text-xs text-charcoal-500 tabular-nums">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="text-charcoal font-medium">₹{cart.subtotal}</span>
            </div>
            <div className="flex justify-between">
              <span>Delivery fee</span>
              <span className={cart.delivery_fee === 0 ? "text-forest-700 font-semibold" : "text-charcoal font-medium"}>
                {cart.delivery_fee === 0 ? "Free" : `₹${cart.delivery_fee}`}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Taxes (GST 5%)</span>
              <span className="text-charcoal font-medium">₹{cart.taxes}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-border text-sm font-bold text-charcoal">
              <span>Total</span>
              <span>₹{cart.total}</span>
            </div>
          </div>

          <Button
            variant="primary"
            size="lg"
            className="w-full"
            onClick={() => void openOrderPreview()}
          >
            Review &amp; checkout
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Order Preview Modal (uses real preview_order & place_order!) */}
      <Modal
        open={previewOpen}
        onClose={() => !placing && setPreviewOpen(false)}
        title="Order preview"
        subtitle={preview ? `${preview.restaurant.name} · ~${preview.estimated_eta_minutes} mins` : "Validating cart & allergens..."}
      >
        {previewLoading ? (
          <div className="py-8 text-center text-sm text-charcoal-500">
            Recalculating server-side total and checking policies...
          </div>
        ) : preview ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-sage-50 border border-sage-200 px-3.5 py-2.5 text-xs text-forest-800">
              Delivering to <span className="font-semibold">{preview.delivery_address}</span>
            </div>

            <div className="divide-y divide-border text-sm">
              {preview.items.map((item) => (
                <div key={item.dish_id} className="flex justify-between py-2">
                  <span>
                    <strong className="text-forest-800 mr-1.5">{item.quantity}×</strong>
                    {item.name}
                  </span>
                  <span className="font-semibold tabular-nums">₹{item.line_total}</span>
                </div>
              ))}
            </div>

            <div className="rounded-xl bg-ivory border border-border p-4 space-y-1.5 text-xs text-charcoal-500 tabular-nums">
              <div className="flex justify-between">
                <span>Item total</span>
                <span className="text-charcoal">₹{preview.subtotal}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery fee</span>
                <span className={preview.delivery_fee === 0 ? "text-forest-700 font-semibold" : "text-charcoal"}>
                  {preview.delivery_fee === 0 ? "Free" : `₹${preview.delivery_fee}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span>GST (5%)</span>
                <span className="text-charcoal">₹{preview.taxes}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-border text-base font-bold text-charcoal">
                <span>Payable amount</span>
                <span>₹{preview.total}</span>
              </div>
            </div>

            {preview.high_value_confirmation_required && (
              <div className="rounded-xl border border-tangerine-200 bg-peach/70 p-3.5 space-y-2">
                <p className="flex items-center gap-2 text-xs font-semibold text-charcoal">
                  <AlertTriangle className="h-4 w-4 text-tangerine-600" />
                  Order exceeds ₹{preview.high_value_threshold}. Explicit confirmation required.
                </p>
                <label className="flex items-start gap-2 text-xs text-charcoal cursor-pointer">
                  <input
                    type="checkbox"
                    checked={highValueAck}
                    onChange={(e) => setHighValueAck(e.target.checked)}
                    className="mt-0.5 accent-forest-800"
                  />
                  <span>I confirm placing this high-value order totaling ₹{preview.total}.</span>
                </label>
              </div>
            )}

            <div className="flex items-center gap-1.5 text-[11px] text-charcoal-500">
              <Lock className="h-3.5 w-3.5 text-forest-700 shrink-0" />
              <span className="truncate">
                Verified single-use ID: <code className="font-mono">{preview.confirmation_id}</code>
              </span>
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-2.5 text-xs text-red-700">
                {error}
              </div>
            )}

            <div className="flex gap-2.5 pt-1">
              <Button variant="secondary" className="flex-1" onClick={() => setPreviewOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                className="flex-1"
                loading={placing}
                disabled={preview.high_value_confirmation_required && !highValueAck}
                onClick={() => void confirmAndPlace()}
              >
                Place order · ₹{preview.total}
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </>
  );
};
