import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  Clock,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";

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
      <div className="flex h-full flex-col items-center justify-center p-6 text-center">
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-cream-100 text-twiggy-600">
          <ShoppingBag className="h-7 w-7" />
        </div>
        <h3 className="font-semibold text-charcoal-900">Your cart is empty</h3>
        <p className="mt-1 text-xs text-stone-500 max-w-[220px]">
          Ask Genie for food or browse restaurants to add policy-verified dishes.
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-stone-200 px-4 py-3 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-charcoal-900">Live Cart</h3>
          {cart.restaurant && (
            <p className="text-xs text-stone-500 truncate max-w-[190px]">
              {cart.restaurant.name} · v{cart.version}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={clearAll}
          disabled={busyId === "__clear__"}
          className="rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600 transition"
          title="Clear cart"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin px-4 py-3 space-y-3">
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-2.5 text-xs text-red-700">
            {error}
          </div>
        )}

        {cart.items.map((item) => (
          <div
            key={item.dish_id}
            className="rounded-xl border border-stone-200 bg-white p-3 shadow-sm"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-charcoal-900 truncate">{item.name}</p>
                <p className="text-[11px] text-stone-500 font-mono">
                  {item.dish_id} · ₹{item.unit_price}
                </p>
              </div>
              <span className="text-xs font-bold text-charcoal-900 shrink-0">
                ₹{item.line_total}
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <div className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-cream-50 p-0.5">
                <button
                  type="button"
                  disabled={busyId === item.dish_id}
                  onClick={() => updateQty(item.dish_id, item.quantity - 1)}
                  className="rounded-md p-1 hover:bg-white text-charcoal-800 disabled:opacity-40"
                >
                  <Minus className="h-3 w-3" />
                </button>
                <span className="px-2 text-xs font-bold tabular-nums">{item.quantity}</span>
                <button
                  type="button"
                  disabled={busyId === item.dish_id}
                  onClick={() => updateQty(item.dish_id, item.quantity + 1)}
                  className="rounded-md p-1 hover:bg-white text-charcoal-800 disabled:opacity-40"
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>
              <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-700">
                <ShieldCheck className="h-3 w-3" /> Safe
              </span>
            </div>
          </div>
        ))}

        {cart.warnings.length > 0 && (
          <div className="space-y-1.5">
            {cart.warnings.map((w, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-2.5 text-[11px] text-amber-900"
              >
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-600" />
                <span>{w}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="border-t border-stone-200 bg-cream-50 p-4 space-y-2">
        <div className="flex items-center justify-between text-xs text-stone-600">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-twiggy-600" /> ETA
          </span>
          <span className="font-semibold text-charcoal-900">
            ~{cart.estimated_eta_minutes} mins ({cart.distance_km} km)
          </span>
        </div>
        <div className="space-y-1 text-xs text-stone-600 pt-1">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>₹{cart.subtotal}</span>
          </div>
          <div className="flex justify-between">
            <span>Delivery Fee</span>
            <span>{cart.delivery_fee === 0 ? "FREE" : `₹${cart.delivery_fee}`}</span>
          </div>
          <div className="flex justify-between">
            <span>GST (5%)</span>
            <span>₹{cart.taxes}</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-stone-200 text-sm font-bold text-charcoal-900">
            <span>Total</span>
            <span>₹{cart.total}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            onPreviewCreated?.();
            navigate("/confirm");
          }}
          className="mt-2 w-full rounded-xl bg-twiggy-600 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-twiggy-700 transition"
        >
          Preview & Confirm Order
        </button>
      </div>
    </div>
  );
};
