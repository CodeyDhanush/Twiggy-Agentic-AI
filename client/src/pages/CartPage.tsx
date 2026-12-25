import React from "react";
import { motion } from "framer-motion";
import { Clock, MapPin, ShieldCheck } from "lucide-react";
import { CartPanel } from "../components/CartPanel";
import { useAuth } from "../context/AuthContext";

export const CartPage: React.FC = () => {
  const { user } = useAuth();

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <section className="texture-cocoa text-cream border-b-4 border-gold/55">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 py-9">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-gold">Checkout</p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold tracking-tight">
            Cart &amp; checkout
          </h1>
          <p className="text-sm text-sand/90 mt-1">
            Review your items before generating a single-use confirmation ID.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8 grid gap-6 lg:grid-cols-[1.15fr_1fr] items-start">
        <div className="space-y-4">
          {user && (
            <div className="rounded-2xl border border-caramel/40 bg-cream p-6 shadow-elevated space-y-4">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cocoa text-gold">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-caramel">
                    Delivery address
                  </p>
                  <p className="text-sm font-bold text-cocoa mt-0.5">{user.address}</p>
                  <p className="text-xs font-medium text-espresso-600">{user.city}</p>
                </div>
              </div>
              <div className="pt-3 border-t border-caramel/25 flex flex-wrap gap-4 text-xs font-medium text-espresso-700">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-olive-800" />
                  Diet &amp; allergens verified on checkout
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-caramel" />
                  Server-recalculated prices &amp; ETA
                </span>
              </div>
            </div>
          )}

          <div className="rounded-2xl texture-olive text-cream p-5 text-xs leading-relaxed shadow-surface border border-olive-800/35">
            Every order passes through{" "}
            <code className="font-mono font-bold text-gold">preview_order</code> to generate a
            single-use cryptographic confirmation ID before{" "}
            <code className="font-mono font-bold text-gold">place_order</code> commits your
            transaction.
          </div>

          <div className="rounded-2xl texture-caramel text-cream p-5 text-xs leading-relaxed shadow-surface">
            <p className="font-display text-base font-semibold text-gold mb-1">
              High-value order safeguard
            </p>
            <p className="text-cream/90">
              Any order exceeding ₹2,000 automatically requires a second explicit confirmation
              checkbox before the backend accepts the transaction.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border-2 border-caramel/45 bg-sand shadow-elevated overflow-hidden min-h-[440px]">
          <CartPanel />
        </div>
      </div>
    </motion.div>
  );
};
