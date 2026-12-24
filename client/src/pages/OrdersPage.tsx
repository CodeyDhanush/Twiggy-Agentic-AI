import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Clock, Radio, XCircle } from "lucide-react";
import { API_BASE, api, getStoredToken } from "../lib/api";
import type { Order } from "../types";

const STAGES = [
  { key: "PLACED", label: "Placed", emoji: "🧾" },
  { key: "ACCEPTED", label: "Accepted", emoji: "👍" },
  { key: "PREPARING", label: "Cooking", emoji: "👨‍🍳" },
  { key: "OUT_FOR_DELIVERY", label: "On the way", emoji: "🛵" },
  { key: "DELIVERED", label: "Delivered", emoji: "🎉" },
];

export const OrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [sseLive, setSseLive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOrders = async () => {
    try {
      const res = await api.listOrders();
      setOrders(res.orders ?? []);
      if (!selectedId && res.orders?.length) {
        setSelectedId(res.orders[0].order_id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadOrders();
  }, []);

  useEffect(() => {
    const active = orders.find((o) => o.order_id === selectedId);
    if (!active || active.status === "DELIVERED" || active.status === "CANCELLED") {
      setSseLive(false);
      return;
    }

    const token = getStoredToken();
    if (!token) return;

    const controller = new AbortController();
    setSseLive(true);

    void (async () => {
      try {
        const res = await fetch(`${API_BASE}/api/orders/${active.order_id}/stream`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });
        if (!res.ok || !res.body) return;
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const blocks = buffer.split("\n\n");
          buffer = blocks.pop() ?? "";
          for (const block of blocks) {
            const dataLine = block.split("\n").find((l) => l.startsWith("data:"));
            if (!dataLine) continue;
            const parsed = JSON.parse(dataLine.slice(5).trim()) as Partial<Order>;
            if (parsed.order_id) {
              setOrders((prev) =>
                prev.map((o) => (o.order_id === parsed.order_id ? { ...o, ...parsed } : o))
              );
            }
          }
        }
      } catch {
        // aborted on unmount
      } finally {
        setSseLive(false);
      }
    })();

    return () => controller.abort();
  }, [selectedId]);

  const handleCancel = async (orderId: string) => {
    setError(null);
    try {
      const updated = await api.cancelOrder(orderId, "Cancelled by customer");
      setOrders((prev) => prev.map((o) => (o.order_id === orderId ? updated : o)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not cancel order.");
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 space-y-4">
        <div className="h-40 rounded-3xl bg-white border border-zinc-100 animate-pulse" />
        <div className="h-40 rounded-3xl bg-white border border-zinc-100 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-7">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-charcoal-900">Your orders</h1>
          <p className="text-sm text-zinc-500 mt-0.5">
            Simulated live progress updates automatically in real time.
          </p>
        </div>
        {sseLive && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 text-xs font-bold text-emerald-700">
            <Radio className="h-3.5 w-3.5 animate-pulse" /> Live updates on
          </span>
        )}
      </div>

      {error && (
        <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="rounded-3xl border border-zinc-200 bg-white p-14 text-center shadow-card">
          <p className="text-5xl mb-3">🛵</p>
          <p className="text-base font-extrabold text-charcoal-900">No orders yet</p>
          <p className="mt-1 text-xs text-zinc-500">
            Your live order tracker will light up as soon as you place an order!
          </p>
          <Link
            to="/app"
            className="mt-5 inline-flex items-center rounded-full bg-twiggy-500 px-5 py-2.5 text-xs font-bold text-white hover:bg-twiggy-600 shadow-glow"
          >
            Ask Genie for dinner
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const stageIdx = STAGES.findIndex((s) => s.key === order.status);
            const isCancelled = order.status === "CANCELLED";
            return (
              <div
                key={order.order_id}
                onClick={() => setSelectedId(order.order_id)}
                className={`rounded-3xl border bg-white p-6 shadow-card cursor-pointer transition ${
                  selectedId === order.order_id
                    ? "border-twiggy-400 shadow-soft"
                    : "border-zinc-200/80 hover:border-zinc-300"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-mono text-zinc-400">{order.order_id}</p>
                    <h2 className="text-lg font-extrabold text-charcoal-900">
                      {order.restaurant?.name ?? order.restaurant?.id}
                    </h2>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      {order.items.map((i) => `${i.quantity}× ${i.name}`).join(", ")}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-extrabold text-charcoal-900">₹{order.total}</p>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold mt-1 ${
                        isCancelled
                          ? "bg-red-50 text-red-700"
                          : order.status === "DELIVERED"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-twiggy-50 text-twiggy-700"
                      }`}
                    >
                      {isCancelled ? (
                        <XCircle className="h-3.5 w-3.5" />
                      ) : order.status === "DELIVERED" ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <Clock className="h-3.5 w-3.5" />
                      )}
                      {STAGES[stageIdx]?.label ?? order.status.replace(/_/g, " ")}
                    </span>
                  </div>
                </div>

                {!isCancelled && (
                  <div className="mt-6 grid grid-cols-5 gap-2">
                    {STAGES.map((stage, idx) => {
                      const done = idx <= stageIdx;
                      const current = idx === stageIdx && order.status !== "DELIVERED";
                      return (
                        <div key={stage.key} className="text-center">
                          <div
                            className={`mx-auto mb-1.5 flex h-9 w-9 items-center justify-center rounded-full text-base transition ${
                              done
                                ? "bg-twiggy-500 text-white shadow-sm"
                                : "bg-zinc-100 text-zinc-400"
                            } ${current ? "ring-4 ring-twiggy-100 scale-110" : ""}`}
                          >
                            {stage.emoji}
                          </div>
                          <div
                            className={`h-1.5 rounded-full mb-1.5 ${
                              done ? "bg-twiggy-500" : "bg-zinc-200"
                            }`}
                          />
                          <p
                            className={`text-[10px] font-bold ${
                              done ? "text-charcoal-900" : "text-zinc-400"
                            }`}
                          >
                            {stage.label}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="mt-5 pt-3 border-t border-zinc-100 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
                  <span>
                    ETA ~<strong>{order.eta_minutes}m</strong> · {order.delivery_address}
                  </span>
                  {["PLACED", "ACCEPTED"].includes(order.status) && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleCancel(order.order_id);
                      }}
                      className="rounded-full border border-red-200 bg-red-50 px-4 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100 transition"
                    >
                      Cancel order
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
