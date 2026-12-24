import React from "react";

/**
 * Authentic Indian FSSAI-style square-dot veg / egg / non-veg indicator
 * paired with a clean label badge.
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

  const color = isJain
    ? { border: "border-emerald-600", dot: "bg-emerald-600", pill: "bg-emerald-50 text-emerald-700 border-emerald-200", label: "Jain" }
    : isVeg
      ? { border: "border-green-600", dot: "bg-green-600", pill: "bg-green-50 text-green-700 border-green-200", label: "Veg" }
      : isEgg
        ? { border: "border-amber-600", dot: "bg-amber-500", pill: "bg-amber-50 text-amber-800 border-amber-200", label: "Egg" }
        : { border: "border-red-600", dot: "bg-red-600", pill: "bg-red-50 text-red-700 border-red-200", label: "Non-Veg" };

  if (compact) {
    return (
      <span
        className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border-[1.5px] bg-white ${color.border}`}
        title={color.label}
      >
        <span className={`h-2 w-2 rounded-full ${color.dot}`} />
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${color.pill}`}
    >
      <span
        className={`inline-flex h-3 w-3 items-center justify-center rounded-[3px] border bg-white ${color.border}`}
      >
        <span className={`h-1.5 w-1.5 rounded-full ${color.dot}`} />
      </span>
      {color.label}
    </span>
  );
};
