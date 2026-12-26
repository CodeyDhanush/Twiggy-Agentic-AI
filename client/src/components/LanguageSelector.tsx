import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Globe } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { INDIAN_LANGUAGES } from "../i18n/languages";

interface LanguageSelectorProps {
  tone?: "light" | "dark";
  compact?: boolean;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  tone = "light",
  compact = false,
}) => {
  const { language, meta, setLanguage } = useLanguage();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const triggerCls =
    tone === "dark"
      ? "border-gold/40 bg-cocoa-900/70 text-cream hover:bg-caramel"
      : "border-caramel/40 bg-sand text-cocoa hover:bg-caramel hover:text-cream";

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Select Indian language"
        aria-haspopup="listbox"
        aria-expanded={open}
        title={`Language: ${meta.englishName} (${meta.nativeName})`}
        className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2 sm:px-2.5 text-xs font-semibold transition group ${triggerCls}`}
      >
        <Globe className={`h-3.5 w-3.5 shrink-0 ${tone === "dark" ? "text-gold" : "text-cocoa group-hover:text-gold"}`} />
        <span className={compact ? "text-[10px]" : "hidden sm:inline text-[11px]"}>
          {compact ? meta.short : meta.nativeName}
        </span>
        {!compact && <span className="sm:hidden text-[10px]">{meta.short}</span>}
        <ChevronDown className={`h-3 w-3 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            initial={{ opacity: 0, y: 4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.14 }}
            className="absolute right-0 z-50 mt-1.5 w-52 max-h-80 overflow-y-auto rounded-xl border border-caramel/40 bg-cream p-1 shadow-elevated"
          >
            <li className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-caramel border-b border-caramel/20 mb-1">
              Indian Languages
            </li>
            {INDIAN_LANGUAGES.map((lang) => {
              const active = lang.code === language;
              return (
                <li key={lang.code} role="option" aria-selected={active}>
                  <button
                    type="button"
                    onClick={() => {
                      setLanguage(lang.code);
                      setOpen(false);
                    }}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition ${
                      active
                        ? "bg-cocoa text-cream font-bold"
                        : "text-espresso hover:bg-sand"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs leading-tight truncate">{lang.nativeName}</p>
                      <p className={`text-[10px] ${active ? "text-sand/85" : "text-espresso-500"}`}>
                        {lang.englishName}
                      </p>
                    </div>
                    {active && <Check className="h-3.5 w-3.5 shrink-0 text-gold" />}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
};
