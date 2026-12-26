import React from "react";
import { motion } from "framer-motion";
import { Clock, Flame, Minus, Plus, ShieldAlert, Star } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { getDishPhoto } from "../lib/foodMedia";
import type { DishSummary } from "../types";
import { DietBadge } from "./DietBadge";
import { FoodImage } from "./ui/Primitives";

interface FoodCardProps {
  dish: DishSummary;
  cuisine?: string;
  quantity: number;
  busy?: boolean;
  onUpdateQty: (nextQty: number) => void;
}

export const FoodCard: React.FC<FoodCardProps> = ({
  dish: d,
  cuisine,
  quantity,
  busy = false,
  onUpdateQty,
}) => {
  const { t } = useLanguage();
  const blocked = d.safe_for_user === false;
  const media = getDishPhoto(d.name, cuisine, d.id);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className={`group rounded-2xl border p-4 transition-all flex gap-4 ${
        blocked
          ? "border-[#8E2A1E]/40 bg-[#F4DFD8]"
          : "border-caramel/30 bg-cream shadow-surface hover:border-caramel hover:shadow-elevated"
      }`}
    >
      <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <DietBadge diet={d.veg_type} jain={d.jain_friendly} />
            {d.spice_level >= 3 && (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-caramel text-cream px-2 py-0.5 text-[10px] font-semibold">
                <Flame className="h-2.5 w-2.5 text-gold" /> Spice {d.spice_level}/5
              </span>
            )}
          </div>

          <h3 className="mt-2 font-heading text-[15px] font-bold text-cocoa leading-snug">
            {d.name}
          </h3>
          <p className="mt-0.5 text-sm font-bold text-terracotta-700 tabular-nums">₹{d.price}</p>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-espresso-600">
            <span className="inline-flex items-center gap-1 tabular-nums font-medium">
              <Star className="h-3 w-3 fill-gold text-gold" /> {d.rating}
            </span>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Clock className="h-3 w-3 text-olive-800" /> {d.estimated_eta_minutes ?? d.prep_minutes}m
            </span>
            {d.allergens.length > 0 && <span>Contains: {d.allergens.join(", ")}</span>}
            {d.allergen_status === "UNKNOWN" && (
              <span className="text-cocoa font-semibold">Allergens unknown</span>
            )}
          </div>
        </div>

        {blocked && d.policy_notes?.[0] && (
          <p className="text-[11px] text-[#7D241C] inline-flex items-start gap-1 leading-snug font-medium">
            <ShieldAlert className="h-3.5 w-3.5 shrink-0 mt-0.5" />
            <span>{d.policy_notes[0]}</span>
          </p>
        )}
      </div>

      <div className="flex flex-col items-center shrink-0">
        <FoodImage
          src={media.url}
          alt={d.name}
          fallbackColor={media.fallbackColor}
          className={`h-24 w-24 sm:h-28 sm:w-28 rounded-xl border border-caramel/30 shadow-sm ${
            blocked ? "grayscale opacity-65" : ""
          }`}
        />

        {quantity > 0 ? (
          <motion.div
            initial={{ scale: 0.92 }}
            animate={{ scale: 1 }}
            className="-mt-4 relative z-10 inline-flex items-center rounded-lg border border-cocoa bg-terracotta text-cream shadow-surface overflow-hidden"
          >
            <button
              type="button"
              disabled={busy}
              onClick={() => onUpdateQty(quantity - 1)}
              aria-label={`Remove one ${d.name}`}
              className="px-2.5 py-1.5 hover:bg-terracotta-700 disabled:opacity-40 transition"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[24px] text-center text-xs font-bold tabular-nums">
              {quantity}
            </span>
            <button
              type="button"
              disabled={busy}
              onClick={() => onUpdateQty(quantity + 1)}
              aria-label={`Add one more ${d.name}`}
              className="px-2.5 py-1.5 hover:bg-terracotta-700 disabled:opacity-40 transition"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ) : (
          <button
            type="button"
            disabled={busy}
            onClick={() => onUpdateQty(1)}
            className={`-mt-4 relative z-10 inline-flex items-center gap-1 rounded-lg px-4 py-1.5 text-xs font-bold shadow-surface border transition ${
              blocked
                ? "bg-sand-light border-border text-espresso-600 hover:border-[#8E2A1E] hover:text-[#7D241C]"
                : "bg-cocoa border-gold/40 text-cream hover:bg-terracotta hover:border-cream/40"
            }`}
          >
            <Plus className="h-3.5 w-3.5 text-gold" />
            {busy ? "..." : t("menuAdd")}
          </button>
        )}
      </div>
    </motion.div>
  );
};
