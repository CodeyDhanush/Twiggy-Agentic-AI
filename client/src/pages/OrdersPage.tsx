import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Clock, MapPin, Package, Radio } from "lucide-react";
import { OrderTimeline } from "../components/OrderTimeline";
import { Button, EmptyState, LoadingSkeleton } from "../components/ui/Primitives";
import { API_BASE, api, getStoredToken } from "../lib/api";
import type { Order } from "../types";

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
      <div className="mx-auto max-w-4xl px-5 py-8 space-y-4">
        <LoadingSkeleton className="h-10 w-48" />
        <LoadingSkeleton className="h-44 w-full rounded-2xl" />
        <LoadingSkeleton className="h-44 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-4xl px-4 sm:px-6 py-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-3 mb-7">
        <div>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-charcoal">
            Live order tracking
          </h1>
          <p className="text-sm text-charcoal-500 mt-1">
            Real-time order updates streamed from the backend over SSE.
          </p>
        </div>
        {sseLive && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-100 border border-sage-200 px-3 py-1 text-xs font-medium text-forest-800">
            <Radio className="h-3.5 w-3.5 animate-pulse text-tangerine-500" />
            Live updates active
          </span>
        )}
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
          {error}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-border bg-white shadow-surface">
          <EmptyState
            icon={<Package className="h-5 w-5" />}
            title="No orders yet"
            description="Once you place an order, follow every stage live from acceptance to delivery."
            action={
              <Link to="/app">
                <Button variant="primary" size="sm">
                  Start an order with Genie
                </Button>
              </Link>
            }
          />
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const isCancelled = order.status === "CANCELLED";
            const active = selectedId === order.order_id;
            return (
              <motion.div
                key={order.order_id}
                layout
                onClick={() => setSelectedId(order.order_id)}
                className={`rounded-2xl border bg-white p-6 cursor-pointer transition-all ${
                  active
                    ? "border-forest-800 shadow-elevated"
                    : "border-border shadow-surface hover:border-forest-200"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[11px] text-charcoal-500">{order.order_id}</p>
                    <h2 className="font-heading text-lg font-bold text-charcoal mt-0.5">
                      {order.restaurant?.name ?? order.restaurant?.id}
                    </h2>
                    <p className="text-xs text-charcoal-500 mt-1">
                      {order.items.map((i) => `${i.quantity}× ${i.name}`).join(", ")}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-heading text-xl font-bold text-forest-800 tabular-nums">
                      ₹{order.total}
                    </p>
                    <span
                      className={`inline-block mt-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        isCancelled
                          ? "bg-red-50 text-red-700"
                          : order.status === "DELIVERED"
                            ? "bg-sage-100 text-forest-800"
                            : "bg-peach text-tangerine-700"
                      }`}
                    >
                      {order.status.replace(/_/g, " ")}
                    </span>
                  </div>
                </div>

                {!isCancelled && (
                  <div className="mt-5 pt-4 border-t border-border/70">
                    <OrderTimeline status={order.status} />
                  </div>
                )}

                <div className="mt-5 pt-3 border-t border-border/70 flex flex-wrap items-center justify-between gap-3 text-xs text-charcoal-500">
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="h-3.5 w-3.5 text-forest-700" />
                      ETA ~{order.eta_minutes} mins
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-forest-700" />
                      {order.delivery_address}
                    </span>
                  </div>

                  {["PLACED", "ACCEPTED"].includes(order.status) && (
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleCancel(order.order_id);
                      }}
                    >
                      Cancel order
                    </Button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
};
