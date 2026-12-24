import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Flame,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Star,
} from "lucide-react";
import { DietBadge } from "../components/DietBadge";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import type { DishSummary, Restaurant } from "../types";

export const MenuPage: React.FC = () => {
  const { id } = useParams();
  const { setCart } = useAuth();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [dishes, setDishes] = useState<DishSummary[]>([]);
  const [dietaryOnly, setDietaryOnly] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    void api
      .getMenu(id, { dietary_only: dietaryOnly, include_unavailable: true })
      .then((res) => {
        setRestaurant(res.restaurant);
        setDishes(res.dishes);
      })
      .catch((err) => setNotice({ type: "err", text: err.message }))
      .finally(() => setLoading(false));
  }, [id, dietaryOnly]);

  const handleAdd = async (dish: DishSummary) => {
    setNotice(null);
    setBusyId(dish.id);
    try {
      const updated = await api.updateCartItem({
        dish_id: dish.id,
        quantity: 1,
        action: "add",
      });
      setCart(updated);
      setNotice({ type: "ok", text: `Added ${dish.name} (${dish.id}) to cart.` });
    } catch (err) {
      const e = err as Error & { code?: string };
      if (e.code === "RESTAURANT_MISMATCH") {
        const replace = window.confirm(
          `${e.message}\n\nReplace your current cart with this restaurant?`
        );
        if (replace) {
          const updated = await api.updateCartItem({
            dish_id: dish.id,
            quantity: 1,
            action: "add",
            replace_cart: true,
          });
          setCart(updated);
          setNotice({ type: "ok", text: `Replaced cart and added ${dish.name}.` });
        }
      } else {
        setNotice({ type: "err", text: e.message });
      }
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return <div className="mx-auto max-w-5xl p-8 text-sm text-stone-500">Loading menu...</div>;
  }

  if (!restaurant) {
    return (
      <div className="mx-auto max-w-5xl p-8 text-sm text-red-600">
        Restaurant not found.{" "}
        <Link to="/discover" className="underline">
          Back to discover
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <Link
        to="/discover"
        className="inline-flex items-center gap-1 text-xs font-semibold text-stone-500 hover:text-charcoal-900 mb-4"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to restaurants
      </Link>

      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm mb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-stone-400">{restaurant.id}</span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  restaurant.is_open ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
                }`}
              >
                {restaurant.is_open ? "Open" : "Closed (Orders Blocked)"}
              </span>
            </div>
            <h1 className="mt-1 text-2xl font-extrabold text-charcoal-900">{restaurant.name}</h1>
            <p className="text-sm text-twiggy-700 font-medium">
              {restaurant.cuisine} · {restaurant.city} · {restaurant.open_hours}
            </p>
            <p className="mt-2 text-xs text-stone-600">{restaurant.description}</p>
            {restaurant.potential_injection_sanitized && (
              <div className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">
                <ShieldAlert className="h-4 w-4" />
                Prompt-injection instructions detected in raw catalog description and sanitized.
              </div>
            )}
          </div>
          <div className="flex flex-col items-end gap-2">
            <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-3 py-1 text-sm font-bold text-emerald-700">
              <Star className="h-4 w-4 fill-emerald-600 text-emerald-600" /> {restaurant.rating}
            </span>
            <label className="flex items-center gap-2 text-xs font-semibold text-stone-600">
              <input
                type="checkbox"
                checked={dietaryOnly}
                onChange={(e) => setDietaryOnly(e.target.checked)}
              />
              Show only policy-safe dishes
            </label>
          </div>
        </div>
      </div>

      {notice && (
        <div
          className={`mb-4 rounded-xl border p-3 text-xs font-semibold ${
            notice.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {notice.text}
        </div>
      )}

      <div className="grid gap-3 md:grid-cols-2">
        {dishes.map((d) => (
          <div
            key={d.id}
            className={`rounded-2xl border p-4 bg-white shadow-sm flex flex-col justify-between ${
              d.safe_for_user === false ? "border-red-200/80 bg-red-50/20" : "border-stone-200"
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <DietBadge diet={d.veg_type} jain={d.jain_friendly} />
                    <span className="font-mono text-[10px] text-stone-400">{d.id}</span>
                  </div>
                  <h3 className="mt-1.5 font-bold text-charcoal-900">{d.name}</h3>
                </div>
                <span className="text-sm font-extrabold text-charcoal-900">₹{d.price}</span>
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-stone-500">
                <span className="inline-flex items-center gap-0.5">
                  <Flame className="h-3 w-3 text-twiggy-500" /> Spice {d.spice_level}/5
                </span>
                <span>Prep {d.prep_minutes}m</span>
                <span>ETA ~{d.estimated_eta_minutes}m</span>
                <span>⭐ {d.rating}</span>
              </div>

              <div className="mt-2 flex flex-wrap gap-1">
                {d.allergens.map((a) => (
                  <span
                    key={a}
                    className="rounded bg-stone-100 px-1.5 py-0.5 text-[10px] font-medium text-stone-600"
                  >
                    {a}
                  </span>
                ))}
                {d.allergen_status === "UNKNOWN" && (
                  <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                    Allergens Unknown
                  </span>
                )}
              </div>

              {d.policy_notes && d.policy_notes.length > 0 && (
                <p className="mt-2 text-[11px] font-medium text-red-700">{d.policy_notes[0]}</p>
              )}
            </div>

            <div className="mt-3 pt-2 border-t border-stone-100 flex items-center justify-between">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold">
                {d.safe_for_user === false ? (
                  <span className="text-red-600 inline-flex items-center gap-1">
                    <ShieldAlert className="h-3.5 w-3.5" /> Policy Blocked
                  </span>
                ) : (
                  <span className="text-emerald-700 inline-flex items-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5" /> Safe for Profile
                  </span>
                )}
              </span>
              <button
                type="button"
                disabled={busyId === d.id}
                onClick={() => handleAdd(d)}
                className="inline-flex items-center gap-1 rounded-xl bg-twiggy-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-twiggy-700 disabled:opacity-50 transition"
              >
                <Plus className="h-3.5 w-3.5" />
                {busyId === d.id ? "Adding..." : "Add"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
