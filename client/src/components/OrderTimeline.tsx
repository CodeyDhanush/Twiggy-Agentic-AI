import React from "react";
import { motion } from "framer-motion";
import { Check, ChefHat, ClipboardCheck, Home, Receipt, Truck } from "lucide-react";

const ORDER_STAGES = [
  { key: "PLACED", label: "Placed", icon: Receipt },
  { key: "ACCEPTED", label: "Accepted", icon: ClipboardCheck },
  { key: "PREPARING", label: "Preparing", icon: ChefHat },
  { key: "OUT_FOR_DELIVERY", label: "Out for delivery", icon: Truck },
  { key: "DELIVERED", label: "Delivered", icon: Home },
] as const;

export const OrderTimeline: React.FC<{ status: string }> = ({ status }) => {
  const activeIdx = ORDER_STAGES.findIndex((s) => s.key === status);
  const progressPct =
    activeIdx < 0 ? 0 : Math.round((activeIdx / (ORDER_STAGES.length - 1)) * 100);

  return (
    <div className="pt-2">
      {/* Desktop Horizontal Timeline */}
      <div className="hidden sm:block relative">
        <div className="absolute top-4 left-5 right-5 h-0.5 bg-border rounded-full" />
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `calc(${progressPct}% - 0px)` }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="absolute top-4 left-5 h-0.5 bg-forest-800 rounded-full max-w-[calc(100%-2.5rem)]"
        />

        <div className="relative grid grid-cols-5">
          {ORDER_STAGES.map((stage, idx) => {
            const Icon = stage.icon;
            const completed = idx < activeIdx || status === "DELIVERED";
            const current = idx === activeIdx && status !== "DELIVERED";
            return (
              <div key={stage.key} className="flex flex-col items-center text-center">
                <div
                  className={`relative flex h-8 w-8 items-center justify-center rounded-full border-2 transition-colors ${
                    completed
                      ? "bg-forest-800 border-forest-800 text-white"
                      : current
                        ? "bg-tangerine-500 border-tangerine-500 text-white"
                        : "bg-white border-border text-charcoal-500"
                  }`}
                >
                  {current && (
                    <motion.span
                      animate={{ scale: [1, 1.5, 1], opacity: [0.6, 0, 0.6] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="absolute inset-0 rounded-full bg-tangerine-500"
                    />
                  )}
                  {completed ? (
                    <Check className="h-3.5 w-3.5 relative z-10" />
                  ) : (
                    <Icon className="h-3.5 w-3.5 relative z-10" />
                  )}
                </div>
                <p
                  className={`mt-2 text-[11px] font-medium ${
                    completed || current ? "text-charcoal" : "text-charcoal-500/70"
                  }`}
                >
                  {stage.label}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile Vertical Timeline */}
      <div className="sm:hidden space-y-3">
        {ORDER_STAGES.map((stage, idx) => {
          const Icon = stage.icon;
          const completed = idx < activeIdx || status === "DELIVERED";
          const current = idx === activeIdx && status !== "DELIVERED";
          return (
            <div key={stage.key} className="flex items-center gap-3">
              <div
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${
                  completed
                    ? "bg-forest-800 border-forest-800 text-white"
                    : current
                      ? "bg-tangerine-500 border-tangerine-500 text-white"
                      : "bg-white border-border text-charcoal-500"
                }`}
              >
                {completed ? <Check className="h-3 w-3" /> : <Icon className="h-3 w-3" />}
              </div>
              <span
                className={`text-xs ${
                  current
                    ? "font-semibold text-tangerine-700"
                    : completed
                      ? "font-medium text-charcoal"
                      : "text-charcoal-500"
                }`}
              >
                {stage.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
