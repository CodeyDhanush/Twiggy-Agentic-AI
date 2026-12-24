import React from "react";

/**
 * Authentic Indian FSSAI-style square-dot veg / egg / non-veg mark.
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
    ? { stroke: "border-[#14633A]", fill: "bg-[#14633A]", text: "text-[#14633A]", label: "Jain" }
    : isVeg
      ? { stroke: "border-[#1A7F4B]", fill: "bg-[#1A7F4B]", text: "text-[#1A7F4B]", label: "Veg" }
      : isEgg
        ? { stroke: "border-[#A16207]", fill: "bg-[#CA8A04]", text: "text-[#854D0E]", label: "Egg" }
        : { stroke: "border-[#B91C1C]", fill: "bg-[#B91C1C]", text: "text-[#991B1B]", label: "Non-veg" };

  const mark = (
    <span
      className={`inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[2px] border-[1.5px] bg-white ${meta.stroke}`}
      title={meta.label}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.fill}`} />
    </span>
  );

  if (compact) return mark;

  return (
    <span className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${meta.text}`}>
      {mark}
      {meta.label}
    </span>
  );
};
