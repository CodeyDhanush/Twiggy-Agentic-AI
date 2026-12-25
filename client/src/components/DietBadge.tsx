import React from "react";

/**
 * Authentic Indian FSSAI-style square-dot dietary indicator styled for Earthy Luxury.
 */
export const DietBadge: React.FC<{ diet: string; jain?: boolean; compact?: boolean; tone?: "light" | "dark" }> = ({
  diet,
  jain,
  compact = false,
  tone = "light",
}) => {
  const lower = diet.toLowerCase();
  const isJain = Boolean(jain || lower === "jain");
  const isVeg = lower === "veg";
  const isEgg = lower === "egg" || lower === "eggetarian";

  const meta = isJain
    ? {
        border: "border-[#3E5C3A]",
        dot: "bg-[#3E5C3A]",
        bg: tone === "dark" ? "bg-olive/90 text-cream" : "bg-olive/25 text-olive-900 border border-olive/40",
        label: "Jain",
      }
    : isVeg
      ? {
          border: "border-[#2D6A4F]",
          dot: "bg-[#2D6A4F]",
          bg: tone === "dark" ? "bg-[#2D6A4F] text-cream" : "bg-[#2D6A4F]/15 text-[#1F4F3A] border border-[#2D6A4F]/30",
          label: "Veg",
        }
      : isEgg
        ? {
            border: "border-[#B98F3B]",
            dot: "bg-[#B98F3B]",
            bg: tone === "dark" ? "bg-gold text-espresso" : "bg-gold/25 text-cocoa border border-gold/50",
            label: "Egg",
          }
        : {
            border: "border-[#8E2A1E]",
            dot: "bg-[#8E2A1E]",
            bg: tone === "dark" ? "bg-[#8E2A1E] text-cream" : "bg-[#8E2A1E]/15 text-[#6D1E15] border border-[#8E2A1E]/30",
            label: "Non-Veg",
          };

  const square = (
    <span
      className={`inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[3px] border-[1.5px] bg-cream-light ${meta.border}`}
      title={meta.label}
      aria-label={meta.label}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
    </span>
  );

  if (compact) return square;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${meta.bg}`}
    >
      {square}
      {meta.label}
    </span>
  );
};
