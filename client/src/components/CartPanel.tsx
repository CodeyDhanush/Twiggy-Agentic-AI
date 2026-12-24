import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, Minus, Plus, Trash2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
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
      setError(err instanceof Error ? err.message : "Could not update bag.");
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
      setError(err instanceof Error ? err.message : "Could not clear bag.");
    } finally {
      setBusyId(null);
    }
  };

  if (!cart || cart.items.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-8 text-center">
        <p className="text-sm font-semibold text-ink">Your bag is empty</p>
        <p className="mt-1 text-xs text-ink-muted max-w-[200px] leading-relaxed">
          Add dishes from the chat or browse a kitchen menu to start an order.
        </p>
        <button
          type="button"
          onClick={() => navigate("/discover")}
          className="mt-4 rounded-lg border border-rule px-4 py-2 text-xs font-medium text-ink hover:bg-paper transition"
        >
          Browse kitchens
        </button>
      </div>
    );
  }

  const remainingForFree = Math.max(0, FREE_DELIVERY_GOAL - cart.subtotal);
  const freePct = Math.min(100, Math.round((cart.subtotal / FREE_DELIVERY_GOAL) * 100));

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-rule px-5 py-3.5 flex items-center justify-between">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-ink">Your bag</h3>
          {cart.restaurant && (
            <p className="text-xs text-ink-muted truncate">{cart.restaurant.name}</p>
          )}
        </div>
        <button
          type="button"
          onClick={clearAll}
          disabled={busyId === "__clear__"}
          className="p-1.5 text-ink-soft hover:text-red-600 rounded-md hover:bg-red-50 transition"
          title="Clear bag"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Subtle free-delivery bar */}
      <div className="px-5 py-2.5 border-b border-rule bg-paper">
        <p className="text-[11px] text-ink-muted">
          {remainingForFree === 0 ? (
            <span className="font-medium text-leaf-700">Free delivery applied</span>
          ) : (
            <>
              Add <span className="font-semibold text-ink">₹{remainingForFree}</span> more for free
              delivery
            </>
          )}
        </p>
        <div className="mt-1.5 h-1 w-full rounded-full bg-rule overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              remainingForFree === 0 ? "bg-leaf-600" : "bg-chili-500"
            }`}
            style={{ width: `${freePct}%` }}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin px-5 py-3 divide-y divide-rule">
        {error && (
          <div className="mb-3 rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-700">
            {error}
          </div>
        )}

        {cart.items.map((item) => (
          <div key={item.dish_id} className="py-3 flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <DietBadge diet={item.veg_type} jain={item.jain_friendly} compact />
                <p className="text-[13px] font-medium text-ink truncate">{item.name}</p>
              </div>
              <p className="mt-0.5 text-xs text-ink-muted tabular-nums">₹{item.line_total}</p>
            </div>

            <div className="inline-flex items-center border border-rule rounded-md bg-white shrink-0">
              <button
                type="button"
                disabled={busyId === item.dish_id}
                onClick={() => updateQty(item.dish_id, item.quantity - 1)}
                className="px-2 py-1 text-ink-muted hover:text-ink disabled:opacity-40"
              >
                <Minus className="h-3 w-3" />
              </button>
              <span className="px-1.5 text-xs font-semibold text-ink tabular-nums">
                {item.quantity}
              </span>
              <button
                type="button"
                disabled={busyId === item.dish_id}
                onClick={() => updateQty(item.dish_id, item.quantity + 1)}
                className="px-2 py-1 text-chili-500 hover:text-chili-700 disabled:opacity-40"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>
          </div>
        ))}

        {cart.warnings.length > 0 && (
          <div className="pt-3 space-y-1.5">
            {cart.warnings.map((w, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-[11px] text-amber-900"
              >
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-700" />
                <span>{w}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="border-t border-rule bg-paper p-5 space-y-2.5">
        <div className="space-y-1.5 text-xs text-ink-muted tabular-nums">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span className="text-ink">₹{cart.subtotal}</span>
          </div>
          <div className="flex justify-between">
            <span>Delivery ({cart.distance_km} km)</span>
            <span className={cart.delivery_fee === 0 ? "text-leaf-700 font-medium" : "text-ink"}>
              {cart.delivery_fee === 0 ? "Free" : `₹${cart.delivery_fee}`}
            </span>
          </div>
          <div className="flex justify-between">
            <span>GST (5%)</span>
            <span className="text-ink">₹{cart.taxes}</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-rule text-sm font-semibold text-ink">
            <span>To pay</span>
            <span>₹{cart.total}</span>
          </div>
        </div>

        <p className="text-[11px] text-ink-muted">
          Estimated arrival: {cart.estimated_eta_minutes} mins
        </p>

        <button
          type="button"
          onClick={() => {
            onPreviewCreated?.();
            navigate("/confirm");
          }}
          className="w-full rounded-lg bg-chili-500 py-2.5 text-sm font-semibold text-white hover:bg-chili-600 transition"
        >
          Checkout · ₹{cart.total}
        </button>
      </div>
    </div>
  );
};
