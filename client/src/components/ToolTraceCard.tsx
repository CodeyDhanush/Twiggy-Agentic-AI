import React, { useState } from "react";
import { CheckCircle2, ChevronDown, ChevronRight, Loader2, ShieldAlert, Wrench } from "lucide-react";
import type { ToolTrace } from "../types";

export const ToolTraceCard: React.FC<{ trace: ToolTrace }> = ({ trace }) => {
  const [open, setOpen] = useState(false);

  return (
    <div
      className={`rounded-xl border text-xs transition-colors ${
        trace.isError
          ? "border-red-200 bg-red-50/70"
          : trace.pending
            ? "border-twiggy-200 bg-twiggy-50/60"
            : "border-stone-200 bg-stone-50/90"
      }`}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left"
      >
        <div className="flex items-center gap-2 min-w-0">
          {trace.pending ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin text-twiggy-600 shrink-0" />
          ) : trace.isError ? (
            <ShieldAlert className="h-3.5 w-3.5 text-red-600 shrink-0" />
          ) : (
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
          )}
          <Wrench className="h-3 w-3 text-stone-400 shrink-0" />
          <span className="font-mono font-semibold text-charcoal-800 truncate">
            {trace.tool}
          </span>
          {trace.isError && (
            <span className="rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-semibold text-red-700">
              BLOCKED / ERROR
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0 text-stone-500">
          {trace.latencyMs !== undefined && <span className="font-mono">{trace.latencyMs}ms</span>}
          {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
        </div>
      </button>
      {open && (
        <div className="border-t border-stone-200/80 px-3 py-2 space-y-2">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-500 mb-1">
              Arguments
            </p>
            <pre className="overflow-x-auto rounded-lg bg-charcoal-900 p-2 font-mono text-[11px] text-amber-100">
              {JSON.stringify(trace.args, null, 2)}
            </pre>
          </div>
          {trace.result !== undefined && (
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-500 mb-1">
                MCP Result
              </p>
              <pre className="max-h-56 overflow-auto rounded-lg bg-white border border-stone-200 p-2 font-mono text-[11px] text-charcoal-800">
                {JSON.stringify(trace.result, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
