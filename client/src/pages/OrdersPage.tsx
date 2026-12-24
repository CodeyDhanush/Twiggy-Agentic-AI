import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API_BASE, api, getStoredToken } from "../lib/api";
import type { Order } from "../types";

const STAGES = [
  { key: "PLACED", label: "Placed" },
  { key: "ACCEPTED", label: "Accepted" },
  { key: "PREPARING", label: "Preparing" },
  { key: "OUT_FOR_DELIVERY", label: "On the way" },
  { key: "DELIVERED", label: "Delivered" },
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
      if (!selectedId && res.orders?.length) setSelectedId(res.orders[0].order_id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load orders.");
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
      <div className="mx-auto max-w-4xl px-5 py-10 text-sm text-ink-muted">Loading orders...</div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-5 sm:px-6 py-8">
      <div className="flex items-end justify-between border-b border-rule pb-5 mb-6">
        <div>
          <h1 className="font-serif text-4xl text-ink">Orders</h1>
          <p className="text-sm text-ink-muted mt-1">
            Statuses update automatically as the simulated kitchen progresses.
          </p>
        </div>
        {sseLive && (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-leaf-700">
            <span className="h-1.5 w-1.5 rounded-full bg-leaf-600 animate-pulse" />
            Live
          </span>
        )}
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="rounded-lg border border-rule bg-white p-12 text-center">
          <p className="text-sm font-semibold text-ink">No orders yet</p>
          <p className="mt-1 text-xs text-ink-muted">
            Once you place an order, you can follow it here.
          </p>
          <Link
            to="/app"
            className="mt-4 inline-block rounded-lg bg-chili-500 px-4 py-2 text-xs font-semibold text-white hover:bg-chili-600"
          >
            Start an order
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
                className={`rounded-lg border bg-white p-5 cursor-pointer transition ${
                  selectedId === order.order_id ? "border-ink" : "border-rule hover:border-[#cfc8bd]"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-ink">
                      {order.restaurant?.name ?? order.restaurant?.id}
                    </h2>
                    <p className="text-xs text-ink-muted mt-0.5">
                      {order.items.map((i) => `${i.quantity}× ${i.name}`).join(", ")}
                    </p>
                    <p className="text-[11px] font-mono text-ink-soft mt-1">{order.order_id}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-base font-semibold text-ink tabular-nums">₹{order.total}</p>
                    <p
                      className={`text-xs font-medium mt-0.5 ${
                        isCancelled
                          ? "text-red-700"
                          : order.status === "DELIVERED"
                            ? "text-leaf-700"
                            : "text-chili-500"
                      }`}
                    >
                      {STAGES[stageIdx]?.label ?? order.status.replace(/_/g, " ")}
                    </p>
                  </div>
                </div>

                {!isCancelled && (
                  <div className="mt-5 grid grid-cols-5 gap-2">
                    {STAGES.map((stage, idx) => {
                      const done = idx <= stageIdx;
                      return (
                        <div key={stage.key}>
                          <div className={`h-1 rounded-full mb-1.5 ${done ? "bg-chili-500" : "bg-rule"}`} />
                          <p className={`text-[11px] ${done ? "text-ink font-medium" : "text-ink-soft"}`}>
                            {stage.label}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="mt-4 pt-3 border-t border-rule flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
                  <span>
                    ETA ~{order.eta_minutes} mins · {order.delivery_address}
                  </span>
                  {["PLACED", "ACCEPTED"].includes(order.status) && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleCancel(order.order_id);
                      }}
                      className="text-xs font-medium text-red-700 hover:underline"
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
