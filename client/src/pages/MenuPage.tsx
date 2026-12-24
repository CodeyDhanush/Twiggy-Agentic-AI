import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Minus, Plus, Search } from "lucide-react";
import { DietBadge } from "../components/DietBadge";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import { getCuisinePhoto, getDishPhoto } from "../lib/cuisineVisuals";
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
      <div className="mx-auto max-w-4xl px-5 py-10 space-y-4">
        <div className="h-44 rounded-lg bg-rule/70 animate-pulse" />
        <div className="h-20 rounded-lg bg-white border border-rule animate-pulse" />
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="mx-auto max-w-4xl px-5 py-12">
        <p className="text-sm font-semibold text-ink">Kitchen not found.</p>
        <Link to="/discover" className="text-xs text-chili-500 underline mt-1 inline-block">
          Back to kitchens
        </Link>
      </div>
    );
  }

  const media = getCuisinePhoto(restaurant.cuisine);
  const filteredDishes = dishes.filter((d) =>
    !query.trim() ? true : d.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="mx-auto max-w-4xl px-5 sm:px-6 py-7 pb-20">
      <Link
        to="/discover"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink mb-5"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to kitchens
      </Link>

      {/* Editorial Header */}
      <div className="grid sm:grid-cols-[1.2fr_1fr] gap-6 items-center pb-7 border-b border-rule">
        <div>
          <p className="text-xs font-medium text-ink-muted">
            {restaurant.cuisine} · {restaurant.city} · {restaurant.open_hours}
          </p>
          <h1 className="mt-1 font-serif text-4xl sm:text-5xl text-ink">{restaurant.name}</h1>
          <p className="mt-2 text-sm text-ink-muted">{restaurant.description}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs">
            <span className="font-semibold text-leaf-700 bg-leaf-50 border border-leaf-100 rounded px-2 py-0.5 tabular-nums">
              {restaurant.rating} ★
            </span>
            <span className={restaurant.is_open ? "text-leaf-700 font-medium" : "text-red-600 font-medium"}>
              {restaurant.is_open ? "Open now" : "Closed for orders"}
            </span>
            {restaurant.potential_injection_sanitized && (
              <span className="text-ink-soft">Description sanitized</span>
            )}
          </div>
        </div>
        <div
          className="aspect-[16/10] overflow-hidden rounded-lg border border-rule"
          style={{ backgroundColor: media.bgFallback }}
        >
          <img src={media.image} alt={restaurant.name} className="h-full w-full object-cover" />
        </div>
      </div>

      {/* Controls */}
      <div className="my-5 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="h-4 w-4 text-ink-soft absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            placeholder="Search menu"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full h-9 rounded-lg border border-rule bg-white pl-9 pr-3 text-xs focus:border-ink focus:outline-none"
          />
        </div>
        <label className="inline-flex items-center gap-2 text-xs font-medium text-ink cursor-pointer">
          <input
            type="checkbox"
            checked={dietaryOnly}
            onChange={(e) => setDietaryOnly(e.target.checked)}
            className="accent-leaf-600"
          />
          Only safe for my profile
        </label>
      </div>

      {notice && (
        <div
          className={`mb-4 rounded-lg border px-3 py-2 text-xs ${
            notice.type === "err"
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-leaf-100 bg-leaf-50 text-leaf-700"
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* Clean Menu List (authentic Zomato/Swiggy row style!) */}
      <div className="divide-y divide-rule border-t border-b border-rule bg-white rounded-lg overflow-hidden">
        {filteredDishes.map((d) => {
          const qty = getCartQty(d.id);
          const blocked = d.safe_for_user === false;
          return (
            <div
              key={d.id}
              className={`p-4 sm:p-5 flex items-start justify-between gap-5 ${
                blocked ? "bg-[#FAF8F5]" : ""
              }`}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <DietBadge diet={d.veg_type} jain={d.jain_friendly} />
                  {d.spice_level >= 3 && (
                    <span className="text-[11px] font-medium text-chili-500">
                      Spicy ({d.spice_level}/5)
                    </span>
                  )}
                </div>
                <h3 className="mt-1.5 text-[15px] font-semibold text-ink">{d.name}</h3>
                <p className="mt-0.5 text-sm font-medium text-ink tabular-nums">₹{d.price}</p>
                <p className="mt-1 text-xs text-ink-muted">
                  {d.rating} ★ · Ready in {d.prep_minutes} mins · Est. {d.estimated_eta_minutes} mins
                  {d.allergens.length > 0 ? ` · Contains: ${d.allergens.join(", ")}` : ""}
                  {d.allergen_status === "UNKNOWN" ? " · Allergens unknown" : ""}
                </p>
                {blocked && d.policy_notes?.[0] && (
                  <p className="mt-1.5 text-xs text-red-700">{d.policy_notes[0]}</p>
                )}
              </div>

              <div className="flex flex-col items-center gap-2 shrink-0">
                <img
                  src={getDishPhoto(d.name, restaurant.cuisine)}
                  alt={d.name}
                  loading="lazy"
                  className={`h-24 w-28 rounded-lg object-cover border border-rule bg-[#E6E0D6] ${
                    blocked ? "opacity-60 grayscale" : ""
                  }`}
                />
                {qty > 0 ? (
                  <div className="inline-flex items-center rounded-md border border-chili-500 bg-white -mt-5 relative z-10 shadow-sm">
                    <button
                      type="button"
                      disabled={busyId === d.id}
                      onClick={() => void updateDish(d, qty - 1)}
                      className="px-2.5 py-1 text-chili-500 hover:bg-chili-50"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="px-2 text-xs font-semibold text-ink tabular-nums">{qty}</span>
                    <button
                      type="button"
                      disabled={busyId === d.id}
                      onClick={() => void updateDish(d, qty + 1)}
                      className="px-2.5 py-1 text-chili-500 hover:bg-chili-50"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={busyId === d.id}
                    onClick={() => void updateDish(d, 1)}
                    className={`rounded-md px-5 py-1.5 text-xs font-semibold -mt-5 relative z-10 shadow-sm transition border ${
                      blocked
                        ? "bg-white border-rule text-ink-muted hover:text-red-700 hover:border-red-300"
                        : "bg-white border-rule text-leaf-700 hover:bg-leaf-600 hover:text-white hover:border-leaf-600"
                    }`}
                  >
                    {busyId === d.id ? "..." : "ADD"}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
