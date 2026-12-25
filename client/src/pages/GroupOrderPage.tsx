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
    <div className="min-h-screen bg-ivory">
      <header className="border-b border-border bg-white px-5 h-16 flex items-center justify-between">
        <Link to="/">
          <BrandLogo showTagline size="sm" />
        </Link>
        <Link to="/app" className="text-xs font-medium text-forest-800 hover:underline">
          Open Genie →
        </Link>
      </header>

      <div className="mx-auto max-w-2xl px-4 py-10">
        <div className="rounded-2xl border border-border bg-white p-6 sm:p-8 shadow-surface space-y-6">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sage-100 text-forest-800">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-heading text-xl font-bold text-charcoal">
                {group?.title ?? "Group Order"}
              </h1>
              <p className="text-xs text-charcoal-500">
                Share code: <code className="font-mono font-semibold">{shareCode}</code>
                {group ? ` · Host: ${group.host_name}` : ""}
              </p>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={addItem} className="grid sm:grid-cols-4 gap-2.5">
            <input
              required
              placeholder="Your name"
              value={memberName}
              onChange={(e) => setMemberName(e.target.value)}
              className="h-10 rounded-[10px] border border-border bg-ivory px-3 text-xs sm:col-span-2 focus:border-forest-800 focus:bg-white focus:outline-none"
            />
            <input
              required
              placeholder="Dish ID (D0001)"
              value={dishId}
              onChange={(e) => setDishId(e.target.value)}
              className="h-10 rounded-[10px] border border-border bg-ivory px-3 text-xs font-mono focus:border-forest-800 focus:bg-white focus:outline-none"
            />
            <div className="flex gap-1.5">
              <input
                type="number"
                min={1}
                max={20}
                value={qty}
                onChange={(e) => setQty(Number(e.target.value))}
                className="h-10 w-14 rounded-[10px] border border-border bg-ivory px-2 text-xs focus:border-forest-800 focus:bg-white focus:outline-none"
              />
              <Button type="submit" variant="primary" className="flex-1 px-0">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </form>

          <div className="divide-y divide-border border-t border-border">
            {(group?.items ?? []).map((i) => (
              <div key={i.id} className="flex justify-between py-3 text-xs">
                <span>
                  <strong className="text-charcoal">{i.member_name}</strong>: {i.quantity}×{" "}
                  {i.dish_name} <span className="font-mono text-charcoal-500">({i.dish_id})</span>
                </span>
                <span className="font-semibold text-forest-800 tabular-nums">₹{i.line_total}</span>
              </div>
            ))}
          </div>

          {group && (
            <div className="border-t border-border pt-4 flex justify-between text-sm font-bold text-charcoal tabular-nums">
              <span>Group subtotal</span>
              <span>₹{group.subtotal}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
