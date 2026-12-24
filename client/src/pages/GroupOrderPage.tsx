import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Plus, Users } from "lucide-react";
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
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm space-y-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-twiggy-100 text-twiggy-700">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-charcoal-900">
              {group?.title ?? "Group Order"}
            </h1>
            <p className="text-xs text-stone-500">
              Share code: <code className="font-mono">{shareCode}</code>
              {group ? ` · Host: ${group.host_name}` : ""}
            </p>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={addItem} className="grid sm:grid-cols-4 gap-2">
          <input
            required
            placeholder="Your name"
            value={memberName}
            onChange={(e) => setMemberName(e.target.value)}
            className="rounded-xl border border-stone-300 px-3 py-2 text-xs sm:col-span-2"
          />
          <input
            required
            placeholder="Dish ID (D0001)"
            value={dishId}
            onChange={(e) => setDishId(e.target.value)}
            className="rounded-xl border border-stone-300 px-3 py-2 text-xs font-mono"
          />
          <div className="flex gap-1">
            <input
              type="number"
              min={1}
              max={20}
              value={qty}
              onChange={(e) => setQty(Number(e.target.value))}
              className="w-14 rounded-xl border border-stone-300 px-2 py-2 text-xs"
            />
            <button
              type="submit"
              className="flex-1 inline-flex items-center justify-center rounded-xl bg-twiggy-600 text-white text-xs font-bold hover:bg-twiggy-700"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </form>

        <div className="divide-y divide-stone-100">
          {(group?.items ?? []).map((i) => (
            <div key={i.id} className="flex justify-between py-2.5 text-xs">
              <span>
                <strong>{i.member_name}</strong>: {i.quantity}× {i.dish_name} ({i.dish_id})
              </span>
              <span className="font-bold">₹{i.line_total}</span>
            </div>
          ))}
        </div>

        {group && (
          <div className="border-t border-stone-200 pt-3 flex justify-between text-sm font-extrabold">
            <span>Group Subtotal</span>
            <span>₹{group.subtotal}</span>
          </div>
        )}
      </div>
    </div>
  );
};
