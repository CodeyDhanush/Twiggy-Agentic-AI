import React from "react";
import { motion } from "framer-motion";
import { Check, ChefHat, ClipboardCheck, Home, Receipt, Truck } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

const ORDER_STAGES = [
  { key: "PLACED", labelKey: "statusPlaced" as const, icon: Receipt },
  { key: "ACCEPTED", labelKey: "statusAccepted" as const, icon: ClipboardCheck },
  { key: "PREPARING", labelKey: "statusPreparing" as const, icon: ChefHat },
  { key: "OUT_FOR_DELIVERY", labelKey: "statusOutForDelivery" as const, icon: Truck },
  { key: "DELIVERED", labelKey: "statusDelivered" as const, icon: Home },
] as const;

export const OrderTimeline: React.FC<{ status: string; onDark?: boolean }> = ({
  status,
  onDark = false,
}) => {
  const { t } = useLanguage();
  const activeIdx = ORDER_STAGES.findIndex((s) => s.key === status);
  const progressPct =
    activeIdx < 0 ? 0 : Math.round((activeIdx / (ORDER_STAGES.length - 1)) * 100);

  return (
    <div className="pt-2">
      {/* Desktop Horizontal Timeline */}
      <div className="hidden sm:block relative">
        <div
          className={`absolute top-4 left-5 right-5 h-1 rounded-full ${
            onDark ? "bg-espresso/70" : "bg-olive/35"
          }`}
        />
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `calc(${progressPct}% - 0px)` }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="absolute top-4 left-5 h-1 bg-gradient-to-r from-caramel to-gold rounded-full max-w-[calc(100%-2.5rem)]"
        />

        <div className="relative grid grid-cols-5">
          {ORDER_STAGES.map((stage, idx) => {
            const Icon = stage.icon;
            const completed = idx < activeIdx || status === "DELIVERED";
            const current = idx === activeIdx && status !== "DELIVERED";
            return (
              <div key={stage.key} className="flex flex-col items-center text-center">
                <div
                  className={`relative flex h-9 w-9 items-center justify-center rounded-full border-2 transition-colors ${
                    completed
                      ? "bg-caramel border-gold text-cream"
                      : current
                        ? "bg-gold border-cream text-espresso"
                        : onDark
                          ? "bg-olive-800 border-olive/70 text-sand/75"
                          : "bg-olive/25 border-olive/50 text-olive-900"
                  }`}
                >
                  {current && (
                    <motion.span
                      animate={{ scale: [1, 1.5, 1], opacity: [0.65, 0, 0.65] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="absolute inset-0 rounded-full bg-gold"
                    />
                  )}
                  {completed ? (
                    <Check className="h-4 w-4 relative z-10" />
                  ) : (
                    <Icon className="h-4 w-4 relative z-10" />
                  )}
                </div>
                <p
                  className={`mt-2 text-[11px] font-semibold ${
                    completed || current
                      ? onDark
                        ? "text-cream"
                        : "text-cocoa"
                      : onDark
                        ? "text-sand/65"
                        : "text-olive-900/65"
                  }`}
                >
                  {t(stage.labelKey)}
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
                    ? "bg-caramel border-gold text-cream"
                    : current
                      ? "bg-gold border-cream text-espresso"
                      : onDark
                        ? "bg-olive-800 border-olive/60 text-sand/70"
                        : "bg-olive/25 border-olive/50 text-olive-900"
                }`}
              >
                {completed ? <Check className="h-3 w-3" /> : <Icon className="h-3 w-3" />}
              </div>
              <span
                className={`text-xs ${
                  current
                    ? onDark
                      ? "font-bold text-gold"
                      : "font-bold text-terracotta-700"
                    : completed
                      ? onDark
                        ? "font-semibold text-cream"
                        : "font-semibold text-cocoa"
                      : onDark
                        ? "text-sand/65"
                        : "text-olive-900/65"
                }`}
              >
                {t(stage.labelKey)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
