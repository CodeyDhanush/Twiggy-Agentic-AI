import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { AlertTriangle, ChevronDown, Clock, Lock, MapPin, ShieldCheck } from "lucide-react";
import { Button, LoadingSkeleton } from "../components/ui/Primitives";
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
      <div className="mx-auto max-w-2xl px-4 py-10 space-y-4">
        <LoadingSkeleton className="h-10 w-1/2" />
        <LoadingSkeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  if (error && !preview) {
    return (
      <div className="mx-auto max-w-lg px-4 py-12">
        <div className="rounded-2xl border-2 border-[#8E2A1E]/40 bg-cream p-7 shadow-elevated space-y-3 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#8E2A1E] text-cream">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <h1 className="font-display text-2xl font-bold text-cocoa">Order preview blocked</h1>
          <p className="text-sm font-medium text-[#7D241C]">{error}</p>
          <div className="pt-3 flex justify-center gap-2.5">
            <Link to="/cart">
              <Button variant="secondary" size="sm">
                Review cart
              </Button>
            </Link>
            <Link to="/discover">
              <Button variant="primary" size="sm">
                Explore kitchens
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!preview) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-2xl px-4 sm:px-6 py-8"
    >
      <div className="overflow-hidden rounded-3xl border-2 border-caramel/45 bg-cream shadow-elevated">
        <div className="texture-cocoa px-6 sm:px-8 py-6 text-cream flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-3xl font-bold">Confirm order</h1>
            <p className="text-sm text-sand/90 mt-0.5">{preview.restaurant.name}</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-olive px-3 py-1 text-xs font-bold text-cream border border-cream/25">
            <ShieldCheck className="h-3.5 w-3.5 text-gold" /> Policy verified
          </span>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="rounded-xl bg-sand-light border border-caramel/30 p-3.5 flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-cocoa text-gold">
                <MapPin className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-caramel">
                  Deliver to
                </p>
                <p className="text-xs font-semibold text-espresso truncate">
                  {preview.delivery_address}
                </p>
              </div>
            </div>
            <div className="rounded-xl bg-sand-light border border-caramel/30 p-3.5 flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-cocoa text-gold">
                <Clock className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-caramel">
                  Estimated ETA
                </p>
                <p className="text-xs font-semibold text-espresso tabular-nums">
                  ~{preview.estimated_eta_minutes} mins ({preview.distance_km} km)
                </p>
              </div>
            </div>
          </div>

          <div className="divide-y divide-caramel/25 border-y border-caramel/25 text-sm">
            {preview.items.map((item) => (
              <div key={item.dish_id} className="flex justify-between py-2.5">
                <span className="text-espresso">
                  <strong className="font-bold text-cocoa mr-2">{item.quantity}×</strong>
                  {item.name}
                </span>
                <span className="font-bold text-cocoa tabular-nums">₹{item.line_total}</span>
              </div>
            ))}
          </div>

          <div className="rounded-2xl texture-cocoa text-cream p-5 space-y-1.5 text-xs tabular-nums">
            <div className="flex justify-between text-sand/85">
              <span>Subtotal</span>
              <span className="text-cream font-medium">₹{preview.subtotal}</span>
            </div>
            <div className="flex justify-between text-sand/85">
              <span>Delivery fee</span>
              <span className={preview.delivery_fee === 0 ? "text-gold font-bold" : "text-cream font-medium"}>
                {preview.delivery_fee === 0 ? "Free" : `₹${preview.delivery_fee}`}
              </span>
            </div>
            <div className="flex justify-between text-sand/85">
              <span>GST (5%)</span>
              <span className="text-cream font-medium">₹{preview.taxes}</span>
            </div>
            <div className="flex justify-between pt-2.5 border-t border-gold/30 text-base font-bold">
              <span>Payable amount</span>
              <span className="text-gold text-lg">₹{preview.total}</span>
            </div>
          </div>

          {preview.high_value_confirmation_required && (
            <div className="rounded-xl border border-terracotta/50 bg-peach p-4 space-y-2">
              <p className="flex items-center gap-2 text-xs font-bold text-cocoa">
                <AlertTriangle className="h-4 w-4 text-terracotta" />
                High-value order check (above ₹{preview.high_value_threshold})
              </p>
              <label className="flex items-start gap-2.5 text-xs text-espresso cursor-pointer">
                <input
                  type="checkbox"
                  checked={highValueAck}
                  onChange={(e) => setHighValueAck(e.target.checked)}
                  className="mt-0.5 accent-cocoa"
                />
                <span>
                  I explicitly confirm placing this order totaling <strong>₹{preview.total}</strong>.
                </span>
              </label>
            </div>
          )}

          <div className="rounded-xl border border-olive/45 bg-olive/20 overflow-hidden">
            <button
              type="button"
              onClick={() => setShowSecurity((v) => !v)}
              className="w-full flex items-center justify-between px-4 py-2.5 text-xs font-bold text-cocoa hover:bg-olive/30 transition"
            >
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-cocoa" /> Single-use confirmation active
              </span>
              <ChevronDown className={`h-4 w-4 transition ${showSecurity ? "rotate-180" : ""}`} />
            </button>
            {showSecurity && (
              <div className="px-4 pb-3 pt-1 border-t border-olive/30 font-mono text-[11px] text-espresso space-y-0.5">
                <p className="break-all">confirmation_id: {preview.confirmation_id}</p>
                <p>
                  cart_version: {preview.cart_version} · expires:{" "}
                  {new Date(preview.expires_at).toLocaleTimeString()}
                </p>
              </div>
            )}
          </div>

          {error && (
            <div className="rounded-xl border border-[#8E2A1E]/40 bg-[#F4DFD8] px-3.5 py-2.5 text-xs font-semibold text-[#7D241C]">
              {error}
            </div>
          )}

          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => void loadPreview()}>
              Refresh preview
            </Button>
            <Button
              variant="primary"
              size="lg"
              loading={placing}
              disabled={preview.high_value_confirmation_required && !highValueAck}
              onClick={() => void handlePlace()}
              className="flex-1"
            >
              Place order · ₹{preview.total}
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
