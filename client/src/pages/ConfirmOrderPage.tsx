import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertTriangle, ChevronDown, Lock } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import type { OrderPreview } from "../types";

export const ConfirmOrderPage: React.FC = () => {
  const { refreshCart } = useAuth();
  const navigate = useNavigate();
  const [preview, setPreview] = useState<OrderPreview | null>(null);
  const [highValueAck, setHighValueAck] = useState(false);
  const [showSecurity, setShowSecurity] = useState(false);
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
      setError(err instanceof Error ? err.message : "Could not prepare order preview.");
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
      <div className="mx-auto max-w-xl px-5 py-16 text-center text-sm text-ink-muted">
        Checking prices and allergen rules...
      </div>
    );
  }

  if (error && !preview) {
    return (
      <div className="mx-auto max-w-lg px-5 py-12">
        <div className="rounded-lg border border-red-200 bg-white p-6 space-y-3">
          <h1 className="text-base font-semibold text-ink">Unable to confirm order</h1>
          <p className="text-sm text-red-700">{error}</p>
          <div className="pt-2 flex gap-2.5">
            <Link to="/cart" className="rounded-lg border border-rule px-4 py-2 text-xs font-medium text-ink">
              Review bag
            </Link>
            <Link to="/discover" className="rounded-lg bg-chili-500 px-4 py-2 text-xs font-medium text-white">
              Browse kitchens
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!preview) return null;

  return (
    <div className="mx-auto max-w-xl px-5 py-10">
      <div className="rounded-lg border border-rule bg-white p-6 sm:p-8 space-y-6">
        <div className="border-b border-rule pb-4">
          <h1 className="font-serif text-3xl text-ink">Confirm order</h1>
          <p className="text-sm text-ink-muted mt-0.5">
            {preview.restaurant.name} · Arrives in ~{preview.estimated_eta_minutes} mins
          </p>
        </div>

        <div className="text-xs text-ink-muted">
          <span className="font-medium text-ink">Deliver to:</span> {preview.delivery_address} (
          {preview.distance_km} km)
        </div>

        <div className="divide-y divide-rule border-y border-rule text-sm">
          {preview.items.map((item) => (
            <div key={item.dish_id} className="flex justify-between py-2.5">
              <span>
                <span className="font-medium text-ink-muted mr-2">{item.quantity}×</span>
                {item.name}
              </span>
              <span className="font-medium tabular-nums">₹{item.line_total}</span>
            </div>
          ))}
        </div>

        <div className="space-y-1.5 text-xs text-ink-muted tabular-nums">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span className="text-ink">₹{preview.subtotal}</span>
          </div>
          <div className="flex justify-between">
            <span>Delivery fee</span>
            <span className={preview.delivery_fee === 0 ? "text-leaf-700 font-medium" : "text-ink"}>
              {preview.delivery_fee === 0 ? "Free" : `₹${preview.delivery_fee}`}
            </span>
          </div>
          <div className="flex justify-between">
            <span>GST (5%)</span>
            <span className="text-ink">₹{preview.taxes}</span>
          </div>
          <div className="flex justify-between pt-2.5 border-t border-rule text-base font-semibold text-ink">
            <span>Total</span>
            <span>₹{preview.total}</span>
          </div>
        </div>

        {preview.high_value_confirmation_required && (
          <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 space-y-2">
            <p className="flex items-center gap-2 text-xs font-semibold text-amber-900">
              <AlertTriangle className="h-4 w-4" />
              Orders above ₹{preview.high_value_threshold} require an extra confirmation
            </p>
            <label className="flex items-start gap-2 text-xs text-amber-900 cursor-pointer">
              <input
                type="checkbox"
                checked={highValueAck}
                onChange={(e) => setHighValueAck(e.target.checked)}
                className="mt-0.5 accent-amber-700"
              />
              <span>Confirm placing this order for ₹{preview.total}.</span>
            </label>
          </div>
        )}

        <div className="rounded-lg border border-rule bg-paper">
          <button
            type="button"
            onClick={() => setShowSecurity((v) => !v)}
            className="w-full flex items-center justify-between px-3.5 py-2 text-xs text-ink-muted hover:text-ink"
          >
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5" /> Verification details
            </span>
            <ChevronDown className={`h-3.5 w-3.5 transition ${showSecurity ? "rotate-180" : ""}`} />
          </button>
          {showSecurity && (
            <div className="px-3.5 pb-3 pt-1 border-t border-rule font-mono text-[10.5px] text-ink-muted space-y-0.5">
              <p className="break-all">confirmation_id: {preview.confirmation_id}</p>
              <p>
                cart_version: {preview.cart_version} · expires:{" "}
                {new Date(preview.expires_at).toLocaleTimeString()}
              </p>
            </div>
          )}
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </div>
        )}

        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={loadPreview}
            className="rounded-lg border border-rule px-4 py-2.5 text-xs font-medium text-ink hover:bg-paper"
          >
            Refresh
          </button>
          <button
            type="button"
            disabled={placing || (preview.high_value_confirmation_required && !highValueAck)}
            onClick={handlePlace}
            className="flex-1 rounded-lg bg-chili-500 py-2.5 text-sm font-semibold text-white hover:bg-chili-600 disabled:opacity-50 transition"
          >
            {placing ? "Placing order..." : `Place order · ₹${preview.total}`}
          </button>
        </div>
      </div>
    </div>
  );
};
