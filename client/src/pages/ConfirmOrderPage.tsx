import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertTriangle, CheckCircle2, Clock, Lock, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import type { OrderPreview } from "../types";

export const ConfirmOrderPage: React.FC = () => {
  const { refreshCart } = useAuth();
  const navigate = useNavigate();
  const [preview, setPreview] = useState<OrderPreview | null>(null);
  const [highValueAck, setHighValueAck] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);

  const loadPreview = async () => {
    setError(null);
    setLoading(true);
    try {
      const p = await api.previewOrder();
      setPreview(p);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate order preview.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadPreview();
  }, []);

  const handlePlace = async () => {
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
      navigate(`/orders?latest=${order.order_id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to place order.");
    } finally {
      setPlacing(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl p-8 text-sm text-stone-500">
        Recalculating prices &amp; generating cryptographic confirmation ID...
      </div>
    );
  }

  if (error && !preview) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          <p className="font-bold">Order preview blocked by backend policy</p>
          <p className="mt-1">{error}</p>
          <div className="mt-4 flex gap-3">
            <Link
              to="/cart"
              className="rounded-xl bg-white border border-red-200 px-4 py-2 text-xs font-bold text-red-700"
            >
              Review Cart
            </Link>
            <Link
              to="/discover"
              className="rounded-xl bg-twiggy-600 px-4 py-2 text-xs font-bold text-white"
            >
              Discover Restaurants
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!preview) return null;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-md space-y-5">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-charcoal-900">Confirm Order</h1>
            <p className="text-xs text-stone-500 mt-0.5">
              Server-verified preview · {preview.restaurant.name} ({preview.restaurant.id})
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-bold text-emerald-700">
            <ShieldCheck className="h-3.5 w-3.5" /> Policy Verified
          </span>
        </div>

        <div className="rounded-2xl bg-charcoal-900 p-4 text-xs font-mono text-amber-100 space-y-1">
          <div className="flex items-center gap-2 text-emerald-300 font-semibold">
            <Lock className="h-3.5 w-3.5" /> Cryptographic Confirmation ID (Single-Use)
          </div>
          <p className="break-all">{preview.confirmation_id}</p>
          <p className="text-[10px] text-stone-400">
            Cart v{preview.cart_version} · Expires {new Date(preview.expires_at).toLocaleTimeString()}
          </p>
        </div>

        <div className="divide-y divide-stone-100 text-sm">
          {preview.items.map((item) => (
            <div key={item.dish_id} className="flex justify-between py-2.5">
              <span>
                <strong className="font-semibold">{item.quantity}×</strong> {item.name}{" "}
                <span className="font-mono text-[11px] text-stone-400">{item.dish_id}</span>
              </span>
              <span className="font-bold">₹{item.line_total}</span>
            </div>
          ))}
        </div>

        <div className="rounded-2xl bg-cream-50 border border-stone-200 p-4 text-xs space-y-1.5">
          <div className="flex justify-between text-stone-600">
            <span>Subtotal</span>
            <span>₹{preview.subtotal}</span>
          </div>
          <div className="flex justify-between text-stone-600">
            <span>Delivery Fee ({preview.distance_km} km)</span>
            <span>{preview.delivery_fee === 0 ? "FREE" : `₹${preview.delivery_fee}`}</span>
          </div>
          <div className="flex justify-between text-stone-600">
            <span>GST (5%)</span>
            <span>₹{preview.taxes}</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-stone-200 text-base font-extrabold text-charcoal-900">
            <span>Server-Verified Total</span>
            <span>₹{preview.total}</span>
          </div>
          <p className="pt-1 flex items-center gap-1.5 text-stone-600">
            <Clock className="h-3.5 w-3.5 text-twiggy-600" />
            Deliver to <strong>{preview.delivery_address}</strong> · ETA ~
            <strong>{preview.estimated_eta_minutes} min</strong>
          </p>
        </div>

        {preview.high_value_confirmation_required && (
          <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-4 space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-amber-900">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              High-Value Order Confirmation Required (&gt; ₹{preview.high_value_threshold})
            </div>
            <label className="flex items-start gap-2 text-xs text-amber-900 cursor-pointer">
              <input
                type="checkbox"
                checked={highValueAck}
                onChange={(e) => setHighValueAck(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                I explicitly confirm placing this high-value order totaling{" "}
                <strong>₹{preview.total}</strong>.
              </span>
            </label>
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            {error}
          </div>
        )}

        <div className="flex gap-3">
          <button
            type="button"
            onClick={loadPreview}
            className="rounded-xl border border-stone-300 px-4 py-3 text-xs font-bold text-charcoal-800 hover:bg-stone-50"
          >
            Refresh Preview
          </button>
          <button
            type="button"
            disabled={
              placing || (preview.high_value_confirmation_required && !highValueAck)
            }
            onClick={handlePlace}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-twiggy-600 py-3 text-sm font-bold text-white hover:bg-twiggy-700 disabled:opacity-50 transition"
          >
            <CheckCircle2 className="h-4 w-4" />
            {placing ? "Placing order atomically..." : `Place Order · ₹${preview.total}`}
          </button>
        </div>
      </div>
    </div>
  );
};
