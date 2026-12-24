import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Clock,
  Flame,
  Minus,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  Star,
} from "lucide-react";
import { DietBadge } from "../components/DietBadge";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import { getCuisineVisual, getDishEmoji } from "../lib/cuisineVisuals";
import type { DishSummary, Restaurant } from "../types";

export const MenuPage: React.FC = () => {
  const { id } = useParams();
  const { cart, setCart } = useAuth();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [dishes, setDishes] = useState<DishSummary[]>([]);
  const [dietaryOnly, setDietaryOnly] = useState(false);
  const [query, setQuery] = useState("");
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

  const getCartQty = (dishId: string): number =>
    cart?.items.find((i) => i.dish_id === dishId)?.quantity ?? 0;

  const updateDish = async (dish: DishSummary, nextQty: number) => {
    setNotice(null);
    setBusyId(dish.id);
    try {
      const updated = await api.updateCartItem({
        dish_id: dish.id,
        quantity: Math.max(1, nextQty),
        action: nextQty <= 0 ? "remove" : "set",
      });
      setCart(updated);
      if (nextQty > 0) {
        setNotice({ type: "ok", text: `Updated ${dish.name} in your bag.` });
      }
    } catch (err) {
      const e = err as Error & { code?: string };
      if (e.code === "RESTAURANT_MISMATCH") {
        const replace = window.confirm(
          `${e.message}\n\nReplace your current bag with ${restaurant?.name}?`
        );
        if (replace) {
          const updated = await api.updateCartItem({
            dish_id: dish.id,
            quantity: 1,
            action: "add",
            replace_cart: true,
          });
          setCart(updated);
          setNotice({ type: "ok", text: `Switched bag and added ${dish.name}.` });
        }
      } else {
        setNotice({ type: "err", text: e.message });
      }
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 space-y-4">
        <div className="h-44 rounded-3xl bg-zinc-200/70 animate-pulse" />
        <div className="grid gap-3 md:grid-cols-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-28 rounded-2xl bg-white border border-zinc-100 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="mx-auto max-w-5xl p-8 text-center">
        <p className="text-4xl mb-2">😕</p>
        <p className="text-sm font-bold text-charcoal-900">Kitchen not found.</p>
        <Link to="/discover" className="mt-2 inline-block text-xs font-bold text-twiggy-600 underline">
          Back to Explore
        </Link>
      </div>
    );
  }

  const visual = getCuisineVisual(restaurant.cuisine);
  const filteredDishes = dishes.filter((d) =>
    !query.trim() ? true : d.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-6 pb-20">
      <Link
        to="/discover"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-500 hover:text-charcoal-900 mb-4"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Explore
      </Link>

      {/* Hero Restaurant Banner */}
      <div className={`overflow-hidden rounded-[2rem] bg-gradient-to-br ${visual.gradient} p-6 sm:p-8 text-white shadow-soft mb-6 relative`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-black/25 backdrop-blur px-3 py-0.5 text-[11px] font-bold">
                {restaurant.cuisine}
              </span>
              <span
                className={`rounded-full px-3 py-0.5 text-[11px] font-bold ${
                  restaurant.is_open ? "bg-emerald-500 text-white" : "bg-red-600 text-white"
                }`}
              >
                {restaurant.is_open ? "Open now" : "Closed"}
              </span>
            </div>
            <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight">
              {restaurant.name}
            </h1>
            <p className="mt-1.5 text-sm text-white/90">
              {restaurant.city} · Open {restaurant.open_hours}
            </p>
            <p className="mt-2 text-xs text-white/85">{restaurant.description}</p>
            {restaurant.potential_injection_sanitized && (
              <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/20 backdrop-blur px-3 py-1 text-[11px] font-semibold text-white">
                <ShieldCheck className="h-3.5 w-3.5" /> Unsafe text removed automatically
              </div>
            )}
          </div>
          <div className="flex flex-col items-end gap-2">
            <span className="text-6xl drop-shadow-md">{visual.emoji}</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-sm font-extrabold text-charcoal-900 shadow-sm">
              <Star className="h-4 w-4 fill-amber-500 text-amber-500" /> {restaurant.rating}
            </span>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="h-4 w-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            placeholder="Search menu..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full h-10 rounded-full border border-zinc-200 bg-white pl-10 pr-4 text-xs shadow-card focus:border-twiggy-400 focus:outline-none"
          />
        </div>
        <label className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 py-2 text-xs font-bold text-charcoal-800 shadow-card cursor-pointer">
          <input
            type="checkbox"
            checked={dietaryOnly}
            onChange={(e) => setDietaryOnly(e.target.checked)}
            className="accent-emerald-600"
          />
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
          Safe for my profile only
        </label>
      </div>

      {notice && (
        <div
          className={`mb-4 rounded-2xl border p-3 text-xs font-semibold animate-fade-up ${
            notice.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* Dish Cards */}
      <div className="grid gap-3.5 md:grid-cols-2">
        {filteredDishes.map((d) => {
          const qty = getCartQty(d.id);
          const blocked = d.safe_for_user === false;
          return (
            <div
              key={d.id}
              className={`rounded-3xl border p-4 bg-white shadow-card flex gap-3.5 transition ${
                blocked
                  ? "border-red-100 bg-red-50/15 opacity-90"
                  : "border-zinc-200/80 hover:border-twiggy-200 hover:shadow-soft"
              }`}
            >
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-cream-50 text-4xl">
                {getDishEmoji(d.name, restaurant.cuisine)}
              </div>

              <div className="flex-1 min-w-0 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <DietBadge diet={d.veg_type} jain={d.jain_friendly} compact />
                      <h3 className="text-sm font-extrabold text-charcoal-900 truncate">{d.name}</h3>
                    </div>
                    <span className="text-sm font-extrabold text-charcoal-900 shrink-0">
                      ₹{d.price}
                    </span>
                  </div>

                  <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-zinc-500">
                    <span className="inline-flex items-center gap-0.5 font-semibold text-charcoal-700">
                      <Star className="h-3 w-3 fill-amber-500 text-amber-500" /> {d.rating}
                    </span>
                    <span className="inline-flex items-center gap-0.5">
                      <Clock className="h-3 w-3 text-twiggy-500" /> {d.estimated_eta_minutes}m
                    </span>
                    {d.spice_level > 0 && (
                      <span className="inline-flex items-center gap-0.5 text-orange-600 font-semibold">
                        <Flame className="h-3 w-3" /> {d.spice_level}/5
                      </span>
                    )}
                  </div>

                  {blocked && d.policy_notes?.[0] && (
                    <p className="mt-1.5 text-[11px] font-medium text-red-600 inline-flex items-center gap-1 line-clamp-1">
                      <ShieldAlert className="h-3 w-3 shrink-0" /> {d.policy_notes[0]}
                    </p>
                  )}
                </div>

                <div className="mt-2.5 flex items-center justify-between">
                  <div className="flex flex-wrap gap-1">
                    {d.allergens.slice(0, 2).map((a) => (
                      <span
                        key={a}
                        className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold text-zinc-600"
                      >
                        {a}
                      </span>
                    ))}
                    {d.allergen_status === "UNKNOWN" && (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                        Unknown allergens
                      </span>
                    )}
                  </div>

                  {qty > 0 ? (
                    <div className="inline-flex items-center gap-1 rounded-full border border-twiggy-200 bg-twiggy-50 p-0.5">
                      <button
                        type="button"
                        disabled={busyId === d.id}
                        onClick={() => void updateDish(d, qty - 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-twiggy-600 shadow-sm hover:bg-twiggy-100"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-5 text-center text-xs font-extrabold text-twiggy-700">
                        {qty}
                      </span>
                      <button
                        type="button"
                        disabled={busyId === d.id}
                        onClick={() => void updateDish(d, qty + 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-twiggy-500 text-white shadow-sm hover:bg-twiggy-600"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={busyId === d.id}
                      onClick={() => void updateDish(d, 1)}
                      className={`inline-flex items-center gap-1 rounded-full px-4 py-1.5 text-xs font-bold transition shadow-sm ${
                        blocked
                          ? "border border-zinc-200 bg-zinc-100 text-zinc-500 hover:bg-red-50 hover:text-red-600 hover:border-red-200"
                          : "bg-twiggy-500 text-white hover:bg-twiggy-600 active:scale-95"
                      }`}
                    >
                      <Plus className="h-3.5 w-3.5" />
                      {busyId === d.id ? "..." : "Add"}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
