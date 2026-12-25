import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, type HTMLMotionProps } from "framer-motion";
import { Check, ChevronDown, Loader2, X } from "lucide-react";

/* ==== Button ==== */
export interface ButtonProps extends HTMLMotionProps<"button"> {
  variant?: "primary" | "forest" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  children?: React.ReactNode;
}

const VARIANT_CLASSES: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary:
    "bg-tangerine-500 text-white hover:bg-tangerine-600 focus-visible:ring-tangerine-200 border border-transparent",
  forest:
    "bg-forest-800 text-white hover:bg-forest-700 focus-visible:ring-forest-200 border border-transparent",
  secondary:
    "bg-white text-charcoal border border-border hover:bg-sage-50 hover:border-forest-200 focus-visible:ring-sage-200",
  ghost:
    "bg-transparent text-charcoal-600 hover:bg-sage-100 hover:text-charcoal border border-transparent focus-visible:ring-sage-200",
  danger:
    "bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 focus-visible:ring-red-200",
};

const SIZE_CLASSES: Record<NonNullable<ButtonProps["size"]>, string> = {
  sm: "h-8 px-3 text-xs rounded-lg gap-1.5",
  md: "h-10 px-4 text-sm rounded-[10px] gap-2",
  lg: "h-12 px-6 text-sm rounded-xl gap-2",
};

export const Button: React.FC<ButtonProps> = ({
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  className = "",
  children,
  ...props
}) => (
  <motion.button
    whileTap={disabled || loading ? undefined : { scale: 0.98 }}
    transition={{ duration: 0.12 }}
    disabled={disabled || loading}
    className={`inline-flex items-center justify-center font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
    {...props}
  >
    {loading && <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />}
    {children}
  </motion.button>
);

/* ==== Input ==== */
export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
}

export const Input: React.FC<InputProps> = ({ label, hint, className = "", id, ...props }) => (
  <div className="space-y-1.5">
    {label && (
      <label htmlFor={id} className="block text-xs font-medium text-charcoal-600">
        {label}
      </label>
    )}
    <input
      id={id}
      className={`w-full h-10 rounded-[10px] border border-border bg-white px-3.5 text-sm text-charcoal placeholder:text-charcoal-500/60 transition focus:border-forest-800 focus:outline-none focus:ring-2 focus:ring-forest-100 ${className}`}
      {...props}
    />
    {hint && <p className="text-[11px] text-charcoal-500">{hint}</p>}
  </div>
);

/* ==== Select (consistent across browsers, no native double chevrons) ==== */
export interface SelectOption {
  value: string;
  label: string;
}

export const Select: React.FC<{
  id?: string;
  label?: string;
  ariaLabel?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  size?: "sm" | "md";
  className?: string;
}> = ({ id, label, ariaLabel, value, onChange, options, size = "md", className = "" }) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const selected = options.find((o) => o.value === value) ?? options[0];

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

  const triggerSize =
    size === "sm"
      ? "h-11 rounded-xl px-3.5 text-xs bg-ivory"
      : "h-10 rounded-[10px] px-3.5 text-sm bg-white";

  return (
    <div ref={rootRef} className={`relative ${label ? "space-y-1.5" : ""} ${className}`}>
      {label && (
        <label htmlFor={id} className="block text-xs font-medium text-charcoal-600">
          {label}
        </label>
      )}
      <button
        id={id}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`flex w-full items-center justify-between gap-2 border border-border font-medium text-charcoal transition focus:border-forest-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-100 ${triggerSize}`}
      >
        <span className="truncate">{selected?.label ?? ""}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-charcoal-500 transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            initial={{ opacity: 0, y: 4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.14 }}
            className="absolute left-0 right-0 z-40 mt-1.5 min-w-[140px] max-h-60 overflow-y-auto rounded-xl border border-border bg-white p-1 shadow-elevated"
          >
            {options.map((opt) => {
              const active = opt.value === value;
              return (
                <li key={opt.value} role="option" aria-selected={active}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition ${
                      size === "sm" ? "text-xs" : "text-sm"
                    } ${
                      active
                        ? "bg-sage-100 font-semibold text-forest-800"
                        : "text-charcoal hover:bg-ivory"
                    }`}
                  >
                    <span className="truncate">{opt.label}</span>
                    {active && <Check className="h-3.5 w-3.5 shrink-0 text-forest-800" />}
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

/* ==== FoodImage with skeleton & fallback ==== */
export const FoodImage: React.FC<{
  src: string;
  alt: string;
  fallbackColor?: string;
  className?: string;
  eager?: boolean;
}> = ({ src, alt, fallbackColor = "#E8EFE7", className = "", eager = false }) => {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    setFailed(false);
    if (!src) {
      setLoaded(false);
      return;
    }
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  const showFallback = !src || failed;

  return (
    <div className={`relative overflow-hidden ${className}`} style={{ backgroundColor: fallbackColor }}>
      {!loaded && !showFallback && (
        <div className="absolute inset-0 bg-gradient-to-r from-black/[0.03] via-black/[0.07] to-black/[0.03] animate-pulse" />
      )}
      {!showFallback ? (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover transition-opacity duration-300 ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
        />
      ) : (
        <div className="h-full w-full flex items-center justify-center text-xs font-medium text-forest-800/70 px-2 text-center">
          {alt}
        </div>
      )}
    </div>
  );
};

/* ==== LoadingSkeleton ==== */
export const LoadingSkeleton: React.FC<{ className?: string }> = ({ className = "" }) => (
  <div className={`animate-pulse rounded-xl bg-sage-100/90 ${className}`} />
);

/* ==== EmptyState ==== */
export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center text-center py-12 px-6">
    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-sage-100 text-forest-800">
      {icon}
    </div>
    <h3 className="font-heading text-base font-semibold text-charcoal">{title}</h3>
    <p className="mt-1.5 text-sm text-charcoal-500 max-w-xs leading-relaxed">{description}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);

/* ==== Modal ==== */
export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}> = ({ open, onClose, title, subtitle, children }) => (
  <AnimatePresence>
    {open && (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-forest-900/40 backdrop-blur-[3px]"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 8 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          role="dialog"
          aria-modal="true"
          className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-border shadow-modal"
        >
          <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-border">
            <div>
              <h2 className="font-heading text-lg font-bold text-charcoal">{title}</h2>
              {subtitle && <p className="text-xs text-charcoal-500 mt-0.5">{subtitle}</p>}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="rounded-lg p-1.5 text-charcoal-500 hover:bg-sage-100 hover:text-charcoal transition"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="p-6">{children}</div>
        </motion.div>
      </div>
    )}
  </AnimatePresence>
);

/* ==== ToastNotification ==== */
export const ToastNotification: React.FC<{
  message: string | null;
  tone?: "default" | "success" | "error";
}> = ({ message, tone = "default" }) => (
  <AnimatePresence>
    {message && (
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.96 }}
        transition={{ duration: 0.2 }}
        className={`fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-xl px-4 py-2.5 text-xs font-medium shadow-elevated border ${
          tone === "error"
            ? "bg-red-700 text-white border-red-800"
            : tone === "success"
              ? "bg-forest-800 text-white border-forest-900"
              : "bg-charcoal text-white border-charcoal-700"
        }`}
      >
        {message}
      </motion.div>
    )}
  </AnimatePresence>
);
