import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Clock, MapPin, Package, Radio } from "lucide-react";
import { OrderTimeline } from "../components/OrderTimeline";
import { Button, EmptyState, LoadingSkeleton } from "../components/ui/Primitives";
import { useLanguage } from "../context/LanguageContext";
import { API_BASE, api, getStoredToken } from "../lib/api";
import type { Order } from "../types";

const CANCEL_FEE_PCT: Record<string, number> = {
  PLACED: 5,
  ACCEPTED: 15,
  PREPARING: 40,
};

const STATUS_KEY: Record<
  string,
  | "statusPlaced"
  | "statusAccepted"
  | "statusPreparing"
  | "statusOutForDelivery"
  | "statusDelivered"
  | "statusCancelled"
> = {
  PLACED: "statusPlaced",
  ACCEPTED: "statusAccepted",
  PREPARING: "statusPreparing",
  OUT_FOR_DELIVERY: "statusOutForDelivery",
  DELIVERED: "statusDelivered",
  CANCELLED: "statusCancelled",
};

function getOrderRefundPreview(order: Order) {
  if (order.cancellation_policy) return order.cancellation_policy;
  const pct = CANCEL_FEE_PCT[order.status];
  if (pct === undefined) return null;
  const fee = Math.round((order.total * pct) / 100);
  return {
    cancelled_from_status: order.status as "PLACED" | "ACCEPTED" | "PREPARING",
    cancellation_fee_pct: pct,
    cancellation_fee: fee,
    refund_amount: Math.max(0, order.total - fee),
    refund_note: `Cancelled during ${order.status} stage: ₹${fee} (${pct}%) fee deducted.`,
  };
}

export const OrdersPage: React.FC = () => {
  const { t } = useLanguage();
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
        <LoadingSkeleton className="h-12 w-56" />
        <LoadingSkeleton className="h-44 w-full rounded-2xl" />
        <LoadingSkeleton className="h-44 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      {/* Olive Tracking Banner */}
      <section className="texture-olive text-cream border-b border-olive-800/40">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-6 sm:py-9 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] text-sand">
              {t("ordersBadge")}
            </p>
            <h1 className="mt-1 font-display text-2xl sm:text-4xl font-bold tracking-tight">
              {t("ordersTitle")}
            </h1>
            <p className="text-xs sm:text-sm text-cream/90 mt-1">
              {t("ordersSub")}
            </p>
          </div>
          {sseLive && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-cocoa border border-gold/45 px-3.5 py-1.5 text-xs font-bold text-cream shadow-sm">
              <Radio className="h-3.5 w-3.5 animate-pulse text-gold" />
              {t("ordersLiveActive")}
            </span>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-8 pb-16">
        {error && (
          <div className="mb-4 rounded-xl border border-[#8E2A1E]/40 bg-[#F4DFD8] px-3.5 py-2.5 text-xs font-semibold text-[#7D241C]">
            {error}
          </div>
        )}

        {orders.length === 0 ? (
          <div className="rounded-2xl border border-caramel/40 bg-cream shadow-elevated">
            <EmptyState
              icon={<Package className="h-5 w-5" />}
              title={t("ordersEmptyTitle")}
              description={t("ordersEmptySub")}
              action={
                <Link to="/app">
                  <Button variant="primary" size="sm">
                    {t("ordersStartGenie")}
                  </Button>
                </Link>
              }
            />
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => {
              const isCancelled = order.status === "CANCELLED";
              const active = selectedId === order.order_id;
              return (
                <motion.div
                  key={order.order_id}
                  layout
                  onClick={() => setSelectedId(order.order_id)}
                  className={`rounded-2xl border-2 p-6 cursor-pointer transition-all ${
                    active
                      ? "texture-cocoa text-cream border-gold/60 shadow-elevated"
                      : "bg-cream text-espresso border-caramel/35 shadow-surface hover:border-caramel"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p
                        className={`font-mono text-[11px] ${
                          active ? "text-sand/80" : "text-caramel"
                        }`}
                      >
                        {order.order_id}
                      </p>
                      <h2 className="font-display text-xl font-bold mt-0.5">
                        {order.restaurant?.name ?? order.restaurant?.id}
                      </h2>
                      <p
                        className={`text-xs mt-1 ${
                          active ? "text-sand/85" : "text-espresso-600"
                        }`}
                      >
                        {order.items.map((i) => `${i.quantity}× ${i.name}`).join(", ")}
                      </p>
                    </div>
                    <div className="text-right">
                      <p
                        className={`font-display text-2xl font-bold tabular-nums ${
                          active ? "text-gold" : "text-cocoa"
                        }`}
                      >
                        ₹{order.total}
                      </p>
                      <span
                        className={`inline-block mt-1 rounded-full px-3 py-0.5 text-[11px] font-bold ${
                          isCancelled
                            ? "bg-[#8E2A1E] text-cream"
                            : order.status === "DELIVERED"
                              ? "bg-olive text-cream"
                              : "bg-terracotta text-cream"
                        }`}
                      >
                        {STATUS_KEY[order.status] ? t(STATUS_KEY[order.status]) : order.status.replace(/_/g, " ")}
                      </span>
                    </div>
                  </div>

                  {isCancelled && (order.refund_amount !== null && order.refund_amount !== undefined) && (
                    <div className="mt-4 rounded-xl border border-gold/40 bg-sand/20 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="space-y-0.5">
                        <p className={`font-bold ${active ? "text-gold" : "text-cocoa"}`}>
                          {t("ordersRefundTitle")}
                          {order.cancelled_from_status ? ` (${order.cancelled_from_status})` : ""}
                        </p>
                        <p className={active ? "text-sand/85" : "text-espresso-600"}>
                          {t("ordersFeeDeducted")}: <strong>₹{order.cancellation_fee ?? 0}</strong> ({order.cancellation_fee_pct ?? 0}%)
                        </p>
                      </div>
                      <div className={`text-right ${active ? "text-cream" : "text-cocoa"}`}>
                        <p className="text-[10px] uppercase tracking-wider opacity-80">{t("ordersRefundAmount")}</p>
                        <p className="font-display text-lg font-bold tabular-nums text-gold">
                          ₹{order.refund_amount}
                        </p>
                      </div>
                    </div>
                  )}

                  {!isCancelled && (
                    <div
                      className={`mt-5 pt-4 border-t ${
                        active ? "border-gold/25" : "border-caramel/25"
                      }`}
                    >
                      <OrderTimeline status={order.status} onDark={active} />
                    </div>
                  )}

                  <div
                    className={`mt-5 pt-3 border-t flex flex-wrap items-center justify-between gap-3 text-xs ${
                      active
                        ? "border-gold/25 text-sand/90"
                        : "border-caramel/25 text-espresso-600"
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-4">
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className={`h-3.5 w-3.5 ${active ? "text-gold" : "text-caramel"}`} />
                        ETA ~{order.eta_minutes} mins
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className={`h-3.5 w-3.5 ${active ? "text-gold" : "text-caramel"}`} />
                        {order.delivery_address}
                      </span>
                    </div>

                    {["PLACED", "ACCEPTED", "PREPARING"].includes(order.status) && (() => {
                      const preview = getOrderRefundPreview(order);
                      return (
                        <div className="flex flex-wrap items-center gap-2.5">
                          {preview && (
                            <span
                              className={`text-[11px] font-medium tabular-nums ${
                                active ? "text-sand/85" : "text-espresso-600"
                              }`}
                            >
                              Fee: ₹{preview.cancellation_fee} ({preview.cancellation_fee_pct}%) · Refund: ₹{preview.refund_amount}
                            </span>
                          )}
                          <Button
                            variant={active ? "secondary" : "danger"}
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              void handleCancel(order.order_id);
                            }}
                          >
                            {t("ordersCancelBtn")}
                          </Button>
                        </div>
                      );
                    })()}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </motion.div>
  );
};
