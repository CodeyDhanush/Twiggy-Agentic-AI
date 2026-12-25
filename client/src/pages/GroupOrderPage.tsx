import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Plus, Users } from "lucide-react";
import { BrandLogo } from "../components/ui/BrandLogo";
import { Button } from "../components/ui/Primitives";
import { api } from "../lib/api";

export const GroupOrderPage: React.FC = () => {
  const { shareCode } = useParams();
  const [group, setGroup] = useState<{
    share_code: string;
    title: string;
    host_name: string;
    subtotal: number;
    items: Array<{
      id: string;
      member_name: string;
      dish_id: string;
      dish_name: string;
      restaurant_name: string;
      unit_price: number;
      quantity: number;
      line_total: number;
    }>;
  } | null>(null);
  const [memberName, setMemberName] = useState("");
  const [dishId, setDishId] = useState("D0001");
  const [qty, setQty] = useState(1);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    if (!shareCode) return;
    try {
      const data = await api.getGroup(shareCode);
      setGroup(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Group link not found.");
    }
  };

  useEffect(() => {
    void load();
  }, [shareCode]);

  const addItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shareCode) return;
    setError(null);
    try {
      await api.addGroupItem(shareCode, {
        member_name: memberName,
        dish_id: dishId,
        quantity: qty,
      });
      setMemberName("");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add item.");
    }
  };

  return (
    <div className="min-h-screen texture-sand">
      <header className="border-b border-border bg-cream/95 px-5 h-16 flex items-center justify-between">
        <Link to="/">
          <BrandLogo showTagline size="sm" />
        </Link>
        <Link to="/app" className="text-xs font-bold text-cocoa hover:text-terracotta">
          Open Genie →
        </Link>
      </header>

      <div className="mx-auto max-w-2xl px-4 py-10">
        <div className="overflow-hidden rounded-3xl border-2 border-caramel/40 bg-cream shadow-elevated">
          <div className="texture-cocoa px-6 py-6 text-cream flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-terracotta text-gold">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold">{group?.title ?? "Group Order"}</h1>
              <p className="text-xs text-sand/85">
                Share code: <code className="font-mono font-bold text-gold">{shareCode}</code>
                {group ? ` · Host: ${group.host_name}` : ""}
              </p>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {error && (
              <div className="rounded-xl border border-[#8E2A1E]/40 bg-[#F4DFD8] px-3.5 py-2.5 text-xs font-semibold text-[#7D241C]">
                {error}
              </div>
            )}

            <form onSubmit={addItem} className="grid sm:grid-cols-4 gap-2.5">
              <input
                required
                placeholder="Your name"
                value={memberName}
                onChange={(e) => setMemberName(e.target.value)}
                className="h-10 rounded-[10px] border border-border bg-sand-light px-3 text-xs text-espresso sm:col-span-2 focus:border-caramel focus:bg-cream focus:outline-none"
              />
              <input
                required
                placeholder="Dish ID (D0001)"
                value={dishId}
                onChange={(e) => setDishId(e.target.value)}
                className="h-10 rounded-[10px] border border-border bg-sand-light px-3 text-xs font-mono text-espresso focus:border-caramel focus:bg-cream focus:outline-none"
              />
              <div className="flex gap-1.5">
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={qty}
                  onChange={(e) => setQty(Number(e.target.value))}
                  className="h-10 w-14 rounded-[10px] border border-border bg-sand-light px-2 text-xs text-espresso focus:border-caramel focus:bg-cream focus:outline-none"
                />
                <Button type="submit" variant="primary" className="flex-1 px-0">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </form>

            <div className="divide-y divide-caramel/25 border-t border-caramel/25">
              {(group?.items ?? []).map((i) => (
                <div key={i.id} className="flex justify-between py-3 text-xs">
                  <span className="text-espresso">
                    <strong className="text-cocoa">{i.member_name}</strong>: {i.quantity}×{" "}
                    {i.dish_name} <span className="font-mono text-caramel">({i.dish_id})</span>
                  </span>
                  <span className="font-bold text-cocoa tabular-nums">₹{i.line_total}</span>
                </div>
              ))}
            </div>

            {group && (
              <div className="rounded-xl bg-cocoa text-cream px-4 py-3 flex justify-between text-sm font-bold tabular-nums">
                <span>Group subtotal</span>
                <span className="text-gold">₹{group.subtotal}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
