import React, { useState } from "react";
import { AlertCircle, Check, ChevronDown, Loader2 } from "lucide-react";
import type { ToolTrace } from "../types";

const LABELS: Record<string, string> = {
  search_restaurants: "Searched kitchens",
  get_menu: "Checked menu",
  add_to_cart: "Updated bag",
  view_cart: "Checked bag",
  preview_order: "Prepared bill",
  place_order: "Placed order",
  track_order: "Checked order status",
  cancel_order: "Cancelled order",
};

export const ToolTraceCard: React.FC<{ trace: ToolTrace }> = ({ trace }) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="inline-block max-w-full align-top">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium transition ${
          trace.isError
            ? "border-red-200 bg-red-50 text-red-700"
            : "border-rule bg-white text-ink-muted hover:text-ink hover:border-[#cfc8bd]"
        }`}
      >
        {trace.pending ? (
          <Loader2 className="h-3 w-3 animate-spin text-chili-500" />
        ) : trace.isError ? (
          <AlertCircle className="h-3 w-3 text-red-600" />
        ) : (
          <Check className="h-3 w-3 text-leaf-600" />
        )}
        <span>{LABELS[trace.tool] ?? trace.tool}</span>
        {trace.latencyMs !== undefined && (
          <span className="text-[10px] text-ink-soft tabular-nums">{trace.latencyMs}ms</span>
        )}
        <ChevronDown
          className={`h-3 w-3 text-ink-soft transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="mt-1.5 w-full max-w-lg rounded-lg border border-rule bg-white p-3 space-y-2 text-[11px]">
          <div className="font-mono text-[10px] uppercase tracking-wider text-ink-soft">
            MCP tool: {trace.tool}
          </div>
          <pre className="overflow-x-auto rounded-md bg-[#F6F4F0] border border-rule p-2 font-mono text-[10.5px] text-ink">
            {JSON.stringify(trace.args, null, 2)}
          </pre>
          {trace.result !== undefined && (
            <pre className="max-h-48 overflow-auto rounded-md bg-[#F6F4F0] border border-rule p-2 font-mono text-[10.5px] text-ink">
              {JSON.stringify(trace.result, null, 2)}
            </pre>
          )}
        </div>
      )}
    </div>
  );
};
