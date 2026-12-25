import React from "react";
import { motion } from "framer-motion";
import { Clock, MapPin, ShieldCheck } from "lucide-react";
import { CartPanel } from "../components/CartPanel";
import { useAuth } from "../context/AuthContext";

export const CartPage: React.FC = () => {
  const { user } = useAuth();

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-5xl px-4 sm:px-6 py-8"
    >
      <div className="mb-6">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-charcoal">
          Cart &amp; checkout
        </h1>
        <p className="text-sm text-charcoal-500 mt-1">
          Review your items before confirming your order.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr] items-start">
        <div className="space-y-4">
          {user && (
            <div className="rounded-2xl border border-border bg-white p-5 shadow-surface space-y-3">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sage-100 text-forest-800">
                  <MapPin className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">
                    Delivery address
                  </p>
                  <p className="text-sm font-medium text-charcoal mt-0.5">{user.address}</p>
                  <p className="text-xs text-charcoal-500">{user.city}</p>
                </div>
              </div>
              <div className="pt-3 border-t border-border flex flex-wrap gap-4 text-xs text-charcoal-500">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-forest-700" />
                  Diet &amp; allergens verified on checkout
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-forest-700" />
                  Server-recalculated prices &amp; ETA
                </span>
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-border bg-sage-50 p-5 text-xs text-forest-800 leading-relaxed">
            Every order passes through <code className="font-mono font-semibold">preview_order</code>{" "}
            to generate a single-use cryptographic confirmation ID before{" "}
            <code className="font-mono font-semibold">place_order</code> commits your transaction.
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-white shadow-surface overflow-hidden min-h-[420px]">
          <CartPanel />
        </div>
      </div>
    </motion.div>
  );
};
