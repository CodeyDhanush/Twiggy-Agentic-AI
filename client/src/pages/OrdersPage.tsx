import React, { useEffect, useState } from "react";
import { CheckCircle2, Clock, Radio, XCircle } from "lucide-react";
import { API_BASE, api, getStoredToken } from "../lib/api";
import type { Order } from "../types";

const STAGES = ["PLACED", "ACCEPTED", "PREPARING", "OUT_FOR_DELIVERY", "DELIVERED"];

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

  // Bonus Priority 1: Live SSE order tracking stream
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
      const updated = await api.cancelOrder(orderId, "Cancelled by customer from UI");
      setOrders((prev) => prev.map((o) => (o.order_id === orderId ? updated : o)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not cancel order.");
    }
  };

  if (loading) {
    return <div className="mx-auto max-w-5xl p-8 text-sm text-stone-500">Loading orders...</div>;
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-charcoal-900">Live Order Tracking</h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Real-time lifecycle updates streamed over Server-Sent Events (SSE).
          </p>
        </div>
        {sseLive && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700">
            <Radio className="h-3.5 w-3.5 animate-pulse" /> SSE Live
          </span>
        )}
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          {error}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 bg-white p-12 text-center text-sm text-stone-500">
          No orders yet. Ask Genie to order something delicious!
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const stageIdx = STAGES.indexOf(order.status);
            const isCancelled = order.status === "CANCELLED";
            return (
              <div
                key={order.order_id}
                onClick={() => setSelectedId(order.order_id)}
                className={`rounded-2xl border bg-white p-5 shadow-sm cursor-pointer transition ${
                  selectedId === order.order_id ? "border-twiggy-400" : "border-stone-200"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs text-stone-400">{order.order_id}</p>
                    <h2 className="text-lg font-bold text-charcoal-900">
                      {order.restaurant?.name ?? order.restaurant?.id}
                    </h2>
                    <p className="text-xs text-stone-500">
                      {order.items.map((i) => `${i.quantity}× ${i.name}`).join(", ")}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-extrabold text-charcoal-900">₹{order.total}</p>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        isCancelled
                          ? "bg-red-50 text-red-700"
                          : order.status === "DELIVERED"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-twiggy-50 text-twiggy-700"
                      }`}
                    >
                      {isCancelled ? (
                        <XCircle className="h-3 w-3" />
                      ) : (
                        <Clock className="h-3 w-3" />
                      )}
                      {order.status.replace(/_/g, " ")}
                    </span>
                  </div>
                </div>

                {!isCancelled && (
                  <div className="mt-5 grid grid-cols-5 gap-2">
                    {STAGES.map((stage, idx) => {
                      const done = idx <= stageIdx;
                      return (
                        <div key={stage} className="text-center">
                          <div
                            className={`h-2 rounded-full mb-1.5 transition ${
                              done ? "bg-twiggy-600" : "bg-stone-200"
                            }`}
                          />
                          <p
                            className={`text-[10px] font-semibold ${
                              done ? "text-charcoal-900" : "text-stone-400"
                            }`}
                          >
                            {stage.replace(/_/g, " ")}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="mt-4 pt-3 border-t border-stone-100 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
                  <span>
                    ETA ~{order.eta_minutes}m · {order.delivery_address}
                  </span>
                  {["PLACED", "ACCEPTED"].includes(order.status) && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleCancel(order.order_id);
                      }}
                      className="rounded-lg border border-red-200 bg-red-50 px-3 py-1 text-xs font-bold text-red-700 hover:bg-red-100"
                    >
                      Cancel Order
                    </button>
                  )}
                  {order.status === "DELIVERED" && (
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Completed
                    </span>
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
