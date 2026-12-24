import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import { getDishEmoji } from "../lib/cuisineVisuals";
import { DietBadge } from "./DietBadge";

const FREE_DELIVERY_GOAL = 500;

export const CartPanel: React.FC<{ onPreviewCreated?: () => void }> = ({ onPreviewCreated }) => {
  const { cart, setCart } = useAuth();
  const navigate = useNavigate();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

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

  if (!cart || cart.items.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-8 text-center">
        <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-twiggy-50 to-cream-100 border border-twiggy-100 text-4xl shadow-sm">
          🛍️
        </div>
        <h3 className="text-base font-bold text-charcoal-900">Your bag is empty</h3>
        <p className="mt-1.5 text-xs text-zinc-500 max-w-[210px] leading-relaxed">
          Tap <span className="font-semibold text-twiggy-600">+ Add</span> on any dish from Genie or
          Explore kitchens to build your meal.
        </p>
        <button
          type="button"
          onClick={() => navigate("/discover")}
          className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-charcoal-900 px-4 py-2 text-xs font-bold text-white hover:bg-charcoal-800 transition"
        >
          Browse Kitchens <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  const remainingForFree = Math.max(0, FREE_DELIVERY_GOAL - cart.subtotal);
  const freePct = Math.min(100, Math.round((cart.subtotal / FREE_DELIVERY_GOAL) * 100));

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="border-b border-zinc-100 px-5 py-4 flex items-center justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <ShoppingBag className="h-4 w-4 text-twiggy-500" />
            <h3 className="text-sm font-extrabold text-charcoal-900">Your Order</h3>
            <span className="rounded-full bg-twiggy-50 px-2 py-0.5 text-[10px] font-bold text-twiggy-600">
              {cart.item_count} {cart.item_count === 1 ? "item" : "items"}
            </span>
          </div>
          {cart.restaurant && (
            <p className="mt-0.5 text-xs text-zinc-500 truncate">{cart.restaurant.name}</p>
          )}
        </div>
        <button
          type="button"
          onClick={clearAll}
          disabled={busyId === "__clear__"}
          className="rounded-full p-2 text-zinc-400 hover:bg-red-50 hover:text-red-600 transition"
          title="Clear bag"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      {/* Free delivery progress bar */}
      <div className="px-5 py-2.5 bg-gradient-to-r from-twiggy-50 to-emerald-50/60 border-b border-zinc-100">
        <p className="text-[11px] font-semibold text-charcoal-800 flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-twiggy-500 shrink-0" />
          {remainingForFree === 0 ? (
            <span className="text-emerald-700">🎉 Free delivery unlocked!</span>
          ) : (
            <span>
              Add <strong className="text-twiggy-600">₹{remainingForFree}</strong> more for{" "}
              <strong className="text-emerald-700">FREE delivery</strong>
            </span>
          )}
        </p>
        <div className="mt-1.5 h-1.5 w-full rounded-full bg-white/90 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              remainingForFree === 0 ? "bg-emerald-500" : "bg-twiggy-500"
            }`}
            style={{ width: `${freePct}%` }}
          />
        </div>
      </div>

      {/* Items */}
      <div className="flex-1 overflow-y-auto scrollbar-thin px-4 py-3 space-y-2.5">
        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        {cart.items.map((item) => (
          <div
            key={item.dish_id}
            className="flex items-center gap-3 rounded-2xl border border-zinc-100 bg-white p-3 shadow-card hover:border-zinc-200 transition"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cream-50 text-xl">
              {getDishEmoji(item.name, cart.restaurant?.cuisine)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <DietBadge diet={item.veg_type} jain={item.jain_friendly} compact />
                <p className="text-xs font-bold text-charcoal-900 truncate">{item.name}</p>
              </div>
              <p className="mt-0.5 text-[11px] font-semibold text-zinc-500">
                ₹{item.unit_price} each ·{" "}
                <span className="text-charcoal-900 font-bold">₹{item.line_total}</span>
              </p>
            </div>
            <div className="inline-flex items-center gap-1 rounded-full border border-twiggy-200 bg-twiggy-50 px-1 py-0.5 shrink-0">
              <button
                type="button"
                disabled={busyId === item.dish_id}
                onClick={() => updateQty(item.dish_id, item.quantity - 1)}
                className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-twiggy-600 hover:bg-twiggy-100 disabled:opacity-40 shadow-sm transition"
              >
                <Minus className="h-3 w-3" />
              </button>
              <span className="w-5 text-center text-xs font-extrabold text-twiggy-700 tabular-nums">
                {item.quantity}
              </span>
              <button
                type="button"
                disabled={busyId === item.dish_id}
                onClick={() => updateQty(item.dish_id, item.quantity + 1)}
                className="flex h-6 w-6 items-center justify-center rounded-full bg-twiggy-500 text-white hover:bg-twiggy-600 disabled:opacity-40 shadow-sm transition"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>
          </div>
        ))}

        {cart.warnings.length > 0 && (
          <div className="space-y-1.5 pt-1">
            {cart.warnings.map((w, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-[11px] font-medium text-amber-900"
              >
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-600" />
                <span>{w}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer Bill */}
      <div className="border-t border-zinc-100 bg-cream-50/70 p-4 space-y-2.5">
        <div className="flex items-center justify-between rounded-xl bg-white border border-zinc-100 px-3 py-2 text-xs">
          <span className="inline-flex items-center gap-1.5 text-zinc-600 font-medium">
            <Clock className="h-3.5 w-3.5 text-twiggy-500" /> Estimated delivery
          </span>
          <span className="font-bold text-charcoal-900">
            {cart.estimated_eta_minutes} mins
          </span>
        </div>

        <div className="space-y-1 text-xs text-zinc-600 px-1">
          <div className="flex justify-between">
            <span>Item total</span>
            <span className="font-medium text-charcoal-800">₹{cart.subtotal}</span>
          </div>
          <div className="flex justify-between">
            <span>Delivery fee ({cart.distance_km} km)</span>
            <span className={cart.delivery_fee === 0 ? "font-bold text-emerald-600" : "font-medium"}>
              {cart.delivery_fee === 0 ? "FREE" : `₹${cart.delivery_fee}`}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Taxes (GST 5%)</span>
            <span className="font-medium text-charcoal-800">₹{cart.taxes}</span>
          </div>
          <div className="flex justify-between pt-2 mt-1 border-t border-dashed border-zinc-200 text-sm font-extrabold text-charcoal-900">
            <span>To Pay</span>
            <span>₹{cart.total}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            onPreviewCreated?.();
            navigate("/confirm");
          }}
          className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-twiggy-500 to-twiggy-600 py-3 text-sm font-bold text-white shadow-glow hover:from-twiggy-600 hover:to-twiggy-700 active:scale-[0.99] transition"
        >
          Checkout · ₹{cart.total}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
