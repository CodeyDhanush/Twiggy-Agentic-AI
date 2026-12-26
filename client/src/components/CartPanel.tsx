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
import { useLanguage } from "../context/LanguageContext";
import { api } from "../lib/api";
import { getDishPhoto } from "../lib/foodMedia";
import type { OrderPreview } from "../types";
import { DietBadge } from "./DietBadge";
import { Button, EmptyState, FoodImage, Modal } from "./ui/Primitives";

const FREE_DELIVERY_GOAL = 500;

export const CartPanel: React.FC<{ onCheckoutSuccess?: () => void }> = ({
  onCheckoutSuccess,
}) => {
  const { cart, setCart, refreshCart } = useAuth();
  const { t } = useLanguage();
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
      <div className="flex h-full items-center justify-center bg-sand">
        <EmptyState
          icon={<ShoppingBag className="h-5 w-5" />}
          title={t("cartEmptyTitle")}
          description={t("cartEmptySub")}
          action={
            <Button variant="caramel" size="sm" onClick={() => navigate("/discover")}>
              {t("genieExploreKitchens")}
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
      <div className="flex h-full flex-col bg-sand">
        {/* Cocoa heading bar */}
        <div className="border-b border-caramel/35 px-5 py-4 flex items-center justify-between gap-2 bg-sand-deep/55">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-display text-base font-bold text-cocoa">{t("cartLiveCart")}</h3>
              <span className="rounded-md bg-cocoa px-2 py-0.5 text-[10px] font-bold text-gold tabular-nums">
                {cart.item_count} {cart.item_count === 1 ? "item" : "items"}
              </span>
            </div>
            {cart.restaurant && (
              <p className="text-xs font-medium text-espresso-700 truncate mt-0.5">
                {cart.restaurant.name}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => void clearAll()}
            disabled={busyId === "__clear__"}
            aria-label="Clear cart"
            className="rounded-lg p-1.5 text-cocoa hover:bg-[#7D241C]/15 hover:text-[#7D241C] transition"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>

        {/* Olive free-delivery strip */}
        <div className="px-5 py-2.5 bg-olive text-cream border-b border-olive-800/40">
          <p className="text-[11px] font-semibold">
            {remainingForFree === 0
              ? t("cartFreeUnlocked")
              : t("cartFreeRemaining", { amount: remainingForFree })}
          </p>
          <div className="mt-1.5 h-1.5 w-full rounded-full bg-espresso/25 overflow-hidden">
            <motion.div
              initial={false}
              animate={{ width: `${freePct}%` }}
              transition={{ duration: 0.35 }}
              className="h-full rounded-full bg-gold"
            />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto scrollbar-thin px-4 py-3 divide-y divide-caramel/25">
          {error && (
            <div className="mb-3 rounded-xl border border-[#8E2A1E]/40 bg-[#F4DFD8] p-2.5 text-xs font-medium text-[#7D241C]">
              {error}
            </div>
          )}

          <AnimatePresence initial={false}>
            {cart.items.map((item) => {
              const photo = getDishPhoto(item.name, cart.restaurant?.cuisine, item.dish_id);
              return (
                <motion.div
                  key={item.dish_id}
                  layout
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="py-3 flex items-center gap-3"
                >
                  <FoodImage
                    src={photo.url}
                    alt={item.name}
                    fallbackColor={photo.fallbackColor}
                    className="h-12 w-12 rounded-lg border border-caramel/30 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <DietBadge diet={item.veg_type} jain={item.jain_friendly} compact />
                      <p className="text-[13px] font-semibold text-cocoa truncate">{item.name}</p>
                    </div>
                    <p className="mt-0.5 text-xs text-espresso-600 tabular-nums">
                      ₹{item.unit_price} × {item.quantity} ={" "}
                      <span className="font-bold text-espresso">₹{item.line_total}</span>
                    </p>
                  </div>

                  <div className="inline-flex items-center rounded-lg bg-terracotta text-cream shrink-0 shadow-sm">
                    <button
                      type="button"
                      disabled={busyId === item.dish_id}
                      onClick={() => void updateQty(item.dish_id, item.quantity - 1)}
                      aria-label={`Decrease quantity of ${item.name}`}
                      className="p-1.5 hover:bg-terracotta-700 rounded-l-lg disabled:opacity-40 transition"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="min-w-[20px] text-center text-xs font-bold tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      disabled={busyId === item.dish_id}
                      onClick={() => void updateQty(item.dish_id, item.quantity + 1)}
                      aria-label={`Increase quantity of ${item.name}`}
                      className="p-1.5 hover:bg-terracotta-700 rounded-r-lg disabled:opacity-40 transition"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {cart.warnings.length > 0 && (
            <div className="pt-3 space-y-2">
              {cart.warnings.map((w, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2 rounded-xl border border-caramel/40 bg-peach p-2.5 text-[11px] font-medium text-espresso"
                >
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5 text-cocoa" />
                  <span>{w}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Rich Cocoa Footer Summary */}
        <div className="border-t border-caramel/50 texture-cocoa p-5 space-y-3 text-cream">
          <div className="flex items-center justify-between text-xs text-sand/90">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-gold" /> {t("cartEta")}
            </span>
            <span className="font-semibold text-cream tabular-nums">
              ~{cart.estimated_eta_minutes} mins ({cart.distance_km} km)
            </span>
          </div>

          <div className="space-y-1.5 text-xs text-sand/85 tabular-nums">
            <div className="flex justify-between">
              <span>{t("cartSubtotal")}</span>
              <span className="text-cream font-medium">₹{cart.subtotal}</span>
            </div>
            <div className="flex justify-between">
              <span>{t("cartDeliveryFee")}</span>
              <span className={cart.delivery_fee === 0 ? "text-gold font-bold" : "text-cream font-medium"}>
                {cart.delivery_fee === 0 ? t("cartFree") : `₹${cart.delivery_fee}`}
              </span>
            </div>
            <div className="flex justify-between">
              <span>{t("cartTaxes")}</span>
              <span className="text-cream font-medium">₹{cart.taxes}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-gold/30 text-sm font-bold">
              <span className="text-cream">{t("cartTotal")}</span>
              <span className="text-gold text-base">₹{cart.total}</span>
            </div>
          </div>

          <Button
            variant="primary"
            size="lg"
            className="w-full"
            onClick={() => void openOrderPreview()}
          >
            {t("cartCheckout")}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Order Preview Modal (preserves real preview_order & place_order!) */}
      <Modal
        open={previewOpen}
        onClose={() => !placing && setPreviewOpen(false)}
        title={t("cartPreviewTitle")}
        subtitle={
          preview
            ? `${preview.restaurant.name} · ~${preview.estimated_eta_minutes} mins`
            : "Validating cart & allergens..."
        }
      >
        {previewLoading ? (
          <div className="py-8 text-center text-sm text-espresso-600">
            Recalculating server-side total and checking policies...
          </div>
        ) : preview ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-olive text-cream px-3.5 py-2.5 text-xs">
              {t("cartDeliverTo")} <span className="font-bold">{preview.delivery_address}</span>
            </div>

            <div className="divide-y divide-caramel/25 text-sm">
              {preview.items.map((item) => (
                <div key={item.dish_id} className="flex justify-between py-2">
                  <span className="text-espresso">
                    <strong className="text-cocoa mr-1.5">{item.quantity}×</strong>
                    {item.name}
                  </span>
                  <span className="font-bold text-cocoa tabular-nums">₹{item.line_total}</span>
                </div>
              ))}
            </div>

            <div className="rounded-xl bg-cocoa text-cream p-4 space-y-1.5 text-xs tabular-nums">
              <div className="flex justify-between text-sand/85">
                <span>{t("cartSubtotal")}</span>
                <span className="text-cream">₹{preview.subtotal}</span>
              </div>
              <div className="flex justify-between text-sand/85">
                <span>{t("cartDeliveryFee")}</span>
                <span className={preview.delivery_fee === 0 ? "text-gold font-bold" : "text-cream"}>
                  {preview.delivery_fee === 0 ? t("cartFree") : `₹${preview.delivery_fee}`}
                </span>
              </div>
              <div className="flex justify-between text-sand/85">
                <span>{t("cartTaxes")}</span>
                <span className="text-cream">₹{preview.taxes}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-gold/30 text-base font-bold">
                <span>{t("cartPayable")}</span>
                <span className="text-gold">₹{preview.total}</span>
              </div>
            </div>

            {preview.high_value_confirmation_required && (
              <div className="rounded-xl border border-terracotta/50 bg-peach p-3.5 space-y-2">
                <p className="flex items-center gap-2 text-xs font-bold text-cocoa">
                  <AlertTriangle className="h-4 w-4 text-terracotta" />
                  Order exceeds ₹{preview.high_value_threshold}. Explicit confirmation required.
                </p>
                <label className="flex items-start gap-2 text-xs text-espresso cursor-pointer">
                  <input
                    type="checkbox"
                    checked={highValueAck}
                    onChange={(e) => setHighValueAck(e.target.checked)}
                    className="mt-0.5 accent-cocoa"
                  />
                  <span>I confirm placing this high-value order totaling ₹{preview.total}.</span>
                </label>
              </div>
            )}

            <div className="flex items-center gap-1.5 text-[11px] text-espresso-600">
              <Lock className="h-3.5 w-3.5 text-cocoa shrink-0" />
              <span className="truncate">
                Verified single-use ID:{" "}
                <code className="font-mono font-semibold text-cocoa">{preview.confirmation_id}</code>
              </span>
            </div>

            {error && (
              <div className="rounded-xl border border-[#8E2A1E]/40 bg-[#F4DFD8] p-2.5 text-xs font-medium text-[#7D241C]">
                {error}
              </div>
            )}

            <div className="flex gap-2.5 pt-1">
              <Button variant="secondary" className="flex-1" onClick={() => setPreviewOpen(false)}>
                {t("genieCancel")}
              </Button>
              <Button
                variant="primary"
                className="flex-1"
                loading={placing}
                disabled={preview.high_value_confirmation_required && !highValueAck}
                onClick={() => void confirmAndPlace()}
              >
                {t("cartPlaceOrder")} · ₹{preview.total}
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </>
  );
};
