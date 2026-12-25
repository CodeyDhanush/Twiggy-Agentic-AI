import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, ChevronDown, Loader2 } from "lucide-react";
import type { ToolTrace } from "../types";

const ACTIVITY_LABELS: Record<string, string> = {
  search_restaurants: "Searching restaurants",
  get_menu: "Retrieving menu",
  add_to_cart: "Updating cart",
  view_cart: "Checking live cart",
  preview_order: "Preparing order preview",
  place_order: "Placing order",
  track_order: "Tracking order",
  cancel_order: "Cancelling order",
};

function sanitizeForDisplay(value: unknown): unknown {
  if (!value || typeof value !== "object") return value;
  if (Array.isArray(value)) return value.map(sanitizeForDisplay);
  const clean: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (/token|secret|password|authorization|api.?key/i.test(k)) {
      clean[k] = "[redacted]";
    } else {
      clean[k] = sanitizeForDisplay(v);
    }
  }
  return clean;
}

export const ToolTraceCard: React.FC<{ trace: ToolTrace }> = ({ trace }) => {
  const [open, setOpen] = useState(false);
  const label = ACTIVITY_LABELS[trace.tool] ?? trace.tool;

  return (
    <div className="inline-block max-w-full align-top">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
          trace.isError
            ? "border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
            : trace.pending
              ? "border-forest-200 bg-sage-50 text-forest-800"
              : "border-border bg-white text-charcoal-600 hover:border-forest-200 hover:text-charcoal"
        }`}
      >
        {trace.pending ? (
          <Loader2 className="h-3 w-3 animate-spin text-forest-800 shrink-0" />
        ) : trace.isError ? (
          <AlertCircle className="h-3 w-3 text-red-600 shrink-0" />
        ) : (
          <CheckCircle2 className="h-3 w-3 text-forest-600 shrink-0" />
        )}
        <span>{label}</span>
        {trace.latencyMs !== undefined && (
          <span className="font-mono text-[10px] text-charcoal-500/80 tabular-nums">
            {trace.latencyMs}ms
          </span>
        )}
        <ChevronDown
          className={`h-3 w-3 text-charcoal-500 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18 }}
            className="overflow-hidden"
          >
            <div className="mt-2 w-full max-w-xl rounded-xl border border-border bg-white p-3.5 shadow-surface space-y-2.5">
              <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-charcoal-500">
                <span>MCP Tool Activity</span>
                <span className="font-mono text-forest-800">{trace.tool}</span>
              </div>
              <div>
                <p className="text-[10px] font-medium text-charcoal-500 mb-1">Parameters</p>
                <pre className="overflow-x-auto rounded-lg bg-forest-900 p-2.5 font-mono text-[11px] text-sage-100">
                  {JSON.stringify(sanitizeForDisplay(trace.args), null, 2)}
                </pre>
              </div>
              {trace.result !== undefined && (
                <div>
                  <p className="text-[10px] font-medium text-charcoal-500 mb-1">Response</p>
                  <pre className="max-h-48 overflow-auto rounded-lg bg-ivory border border-border p-2.5 font-mono text-[11px] text-charcoal">
                    {JSON.stringify(sanitizeForDisplay(trace.result), null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
