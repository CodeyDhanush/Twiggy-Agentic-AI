import React from "react";

/**
 * Authentic Indian FSSAI-style square-dot dietary indicator.
 */
export const DietBadge: React.FC<{ diet: string; jain?: boolean; compact?: boolean }> = ({
  diet,
  jain,
  compact = false,
}) => {
  const lower = diet.toLowerCase();
  const isJain = Boolean(jain || lower === "jain");
  const isVeg = lower === "veg";
  const isEgg = lower === "egg" || lower === "eggetarian";

  const meta = isJain
    ? { border: "border-forest-800", dot: "bg-forest-800", bg: "bg-sage-100 text-forest-800", label: "Jain" }
    : isVeg
      ? { border: "border-emerald-700", dot: "bg-emerald-700", bg: "bg-emerald-50 text-emerald-800", label: "Veg" }
      : isEgg
        ? { border: "border-amber-700", dot: "bg-amber-600", bg: "bg-amber-50 text-amber-800", label: "Egg" }
        : { border: "border-red-700", dot: "bg-red-700", bg: "bg-red-50 text-red-800", label: "Non-Veg" };

  const square = (
    <span
      className={`inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[3px] border-[1.5px] bg-white ${meta.border}`}
      title={meta.label}
      aria-label={meta.label}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
    </span>
  );

  if (compact) return square;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${meta.bg}`}
    >
      {square}
      {meta.label}
    </span>
  );
};
