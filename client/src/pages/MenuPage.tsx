import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Clock, MapPin, Search, ShieldCheck, Star } from "lucide-react";
import { FoodCard } from "../components/FoodCard";
import { FoodImage, LoadingSkeleton, ToastNotification } from "../components/ui/Primitives";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import { getCuisinePhoto } from "../lib/foodMedia";
import type { DishSummary, Restaurant } from "../types";

export const MenuPage: React.FC = () => {
  const { id } = useParams();
  const { cart, setCart } = useAuth();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [dishes, setDishes] = useState<DishSummary[]>([]);
  const [dietaryOnly, setDietaryOnly] = useState(false);
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; tone: "default" | "success" | "error" } | null>(null);
  const [loading, setLoading] = useState(true);

  const showToast = (msg: string, tone: "default" | "success" | "error" = "default") => {
    setToast({ msg, tone });
    setTimeout(() => setToast(null), 2800);
  };

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    void api
      .getMenu(id, { dietary_only: dietaryOnly, include_unavailable: true })
      .then((res) => {
        setRestaurant(res.restaurant);
        setDishes(res.dishes);
      })
      .catch((err) => showToast(err.message, "error"))
      .finally(() => setLoading(false));
  }, [id, dietaryOnly]);

  const getCartQty = (dishId: string): number =>
    cart?.items.find((i) => i.dish_id === dishId)?.quantity ?? 0;

  const updateDish = async (dish: DishSummary, nextQty: number) => {
    setBusyId(dish.id);
    try {
      const updated = await api.updateCartItem({
        dish_id: dish.id,
        quantity: Math.max(1, nextQty),
        action: nextQty <= 0 ? "remove" : "set",
      });
      setCart(updated);
      if (nextQty > 0) showToast(`Updated ${dish.name}`, "success");
    } catch (err) {
      const e = err as Error & { code?: string };
      if (e.code === "RESTAURANT_MISMATCH") {
        const replace = window.confirm(
          `${e.message}\n\nReplace your current cart with ${restaurant?.name}?`
        );
        if (replace) {
          const updated = await api.updateCartItem({
            dish_id: dish.id,
            quantity: 1,
            action: "add",
            replace_cart: true,
          });
          setCart(updated);
          showToast(`Added ${dish.name}`, "success");
        }
      } else {
        showToast(e.message, "error");
      }
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-8 space-y-5">
        <LoadingSkeleton className="h-56 w-full rounded-2xl" />
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <LoadingSkeleton key={i} className="h-32 w-full rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="mx-auto max-w-4xl px-5 py-14 text-center">
        <p className="font-heading text-lg font-semibold text-charcoal">Restaurant not found</p>
        <Link to="/discover" className="mt-2 inline-block text-sm font-medium text-forest-800 underline">
          Back to kitchens
        </Link>
      </div>
    );
  }

  const cover = getCuisinePhoto(restaurant.cuisine);
  const filteredDishes = dishes.filter((d) =>
    !query.trim() ? true : d.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-6xl px-4 sm:px-6 py-7 pb-20"
    >
      <ToastNotification message={toast?.msg ?? null} tone={toast?.tone} />

      <Link
        to="/discover"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-charcoal-500 hover:text-charcoal mb-4 transition"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to kitchens
      </Link>

      {/* Immersive Cover Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-border shadow-elevated mb-7">
        <FoodImage
          src={cover.url}
          alt={restaurant.name}
          fallbackColor={cover.fallbackColor}
          className="h-52 sm:h-64 w-full"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-900/90 via-forest-900/45 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 text-white flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="rounded-full bg-white/15 backdrop-blur px-2.5 py-0.5 text-[11px] font-medium">
                {restaurant.cuisine}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  restaurant.is_open ? "bg-emerald-600" : "bg-red-600"
                }`}
              >
                {restaurant.is_open ? "Open now" : "Closed"}
              </span>
              {restaurant.potential_injection_sanitized && (
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 backdrop-blur px-2.5 py-0.5 text-[11px]">
                  <ShieldCheck className="h-3 w-3 text-[#F8B690]" /> Untrusted text sanitized
                </span>
              )}
            </div>
            <h1 className="font-heading text-2xl sm:text-4xl font-bold tracking-tight">
              {restaurant.name}
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-sage-100/90">{restaurant.description}</p>
          </div>

          <div className="flex items-center gap-3 text-xs font-medium">
            <span className="inline-flex items-center gap-1 rounded-xl bg-white text-charcoal px-3 py-1.5 font-bold shadow-sm tabular-nums">
              <Star className="h-3.5 w-3.5 fill-tangerine-500 text-tangerine-500" />
              {restaurant.rating}
            </span>
            <span className="inline-flex items-center gap-1 rounded-xl bg-black/35 backdrop-blur px-3 py-1.5">
              <MapPin className="h-3.5 w-3.5" /> {restaurant.city}
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 rounded-xl bg-black/35 backdrop-blur px-3 py-1.5">
              <Clock className="h-3.5 w-3.5" /> {restaurant.open_hours}
            </span>
          </div>
        </div>
      </div>

      {/* Menu Controls */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="h-4 w-4 text-charcoal-500/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            placeholder="Search dishes on this menu..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full h-10 rounded-xl border border-border bg-white pl-10 pr-4 text-sm text-charcoal focus:border-forest-800 focus:outline-none focus:ring-2 focus:ring-forest-100"
          />
        </div>
        <label className="inline-flex items-center gap-2 rounded-xl border border-border bg-white px-4 py-2 text-xs font-medium text-charcoal shadow-surface cursor-pointer">
          <input
            type="checkbox"
            checked={dietaryOnly}
            onChange={(e) => setDietaryOnly(e.target.checked)}
            className="accent-forest-800"
          />
          <ShieldCheck className="h-3.5 w-3.5 text-forest-700" />
          Safe for my profile only
        </label>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {filteredDishes.map((d) => (
          <FoodCard
            key={d.id}
            dish={d}
            cuisine={restaurant.cuisine}
            quantity={getCartQty(d.id)}
            busy={busyId === d.id}
            onUpdateQty={(nextQty) => void updateDish(d, nextQty)}
          />
        ))}
      </div>
    </motion.div>
  );
};
