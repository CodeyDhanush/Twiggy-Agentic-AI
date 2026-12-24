import React, { useState } from "react";
import { CheckCircle2, ChevronDown, Loader2, ShieldAlert, Sparkles } from "lucide-react";
import type { ToolTrace } from "../types";

const FRIENDLY_LABELS: Record<string, string> = {
  search_restaurants: "Searched kitchens",
  get_menu: "Checked menu",
  add_to_cart: "Updated cart",
  view_cart: "Read live cart",
  preview_order: "Verified order & total",
  place_order: "Placed order",
  track_order: "Tracked order",
  cancel_order: "Cancelled order",
};

export const ToolTraceCard: React.FC<{ trace: ToolTrace }> = ({ trace }) => {
  const [open, setOpen] = useState(false);
  const label = FRIENDLY_LABELS[trace.tool] ?? trace.tool;

  return (
    <div className="inline-block max-w-full align-top">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
          trace.isError
            ? "border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
            : trace.pending
              ? "border-twiggy-200 bg-twiggy-50 text-twiggy-700"
              : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-900 shadow-sm"
        }`}
      >
        {trace.pending ? (
          <Loader2 className="h-3 w-3 animate-spin text-twiggy-500 shrink-0" />
        ) : trace.isError ? (
          <ShieldAlert className="h-3 w-3 text-red-600 shrink-0" />
        ) : (
          <CheckCircle2 className="h-3 w-3 text-emerald-600 shrink-0" />
        )}
        <span>{label}</span>
        <span className="hidden sm:inline font-mono text-[10px] text-zinc-400">
          {trace.tool}
        </span>
        {trace.latencyMs !== undefined && (
          <span className="font-mono text-[10px] text-zinc-400">{trace.latencyMs}ms</span>
        )}
        <ChevronDown
          className={`h-3 w-3 text-zinc-400 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="mt-2 w-full max-w-xl rounded-2xl border border-zinc-200 bg-white p-3 shadow-card space-y-2 animate-fade-up">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
            <Sparkles className="h-3 w-3 text-twiggy-500" /> MCP Tool Call · {trace.tool}
          </div>
          <div>
            <p className="text-[10px] font-semibold text-zinc-500 mb-1">Input</p>
            <pre className="overflow-x-auto rounded-xl bg-charcoal-900 p-2.5 font-mono text-[11px] text-amber-100">
              {JSON.stringify(trace.args, null, 2)}
            </pre>
          </div>
          {trace.result !== undefined && (
            <div>
              <p className="text-[10px] font-semibold text-zinc-500 mb-1">Output</p>
              <pre className="max-h-52 overflow-auto rounded-xl bg-zinc-50 border border-zinc-200 p-2.5 font-mono text-[11px] text-zinc-800">
                {JSON.stringify(trace.result, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
