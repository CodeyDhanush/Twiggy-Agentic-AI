import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Clock, MapPin, Search, ShieldCheck, Star } from "lucide-react";
import { FoodCard } from "../components/FoodCard";
import { FoodImage, LoadingSkeleton, ToastNotification } from "../components/ui/Primitives";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { api } from "../lib/api";
import { getCuisinePhoto } from "../lib/foodMedia";
import type { DishSummary, Restaurant } from "../types";

export const MenuPage: React.FC = () => {
  const { id } = useParams();
  const { cart, setCart } = useAuth();
  const { t } = useLanguage();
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
        <LoadingSkeleton className="h-60 w-full rounded-2xl" />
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
        <p className="font-display text-2xl font-bold text-cocoa">Restaurant not found</p>
        <Link to="/discover" className="mt-2 inline-block text-sm font-semibold text-caramel underline">
          {t("menuBack")}
        </Link>
      </div>
    );
  }

  const cover = getCuisinePhoto(restaurant.cuisine, restaurant.id);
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
        className="inline-flex items-center gap-1.5 text-xs font-bold text-cocoa hover:text-terracotta mb-4 transition"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> {t("menuBack")}
      </Link>

      {/* Large Cover + Deep Cocoa Information Section */}
      <div className="overflow-hidden rounded-2xl sm:rounded-3xl border-2 border-caramel/45 shadow-elevated mb-5 sm:mb-7 bg-cocoa">
        <div className="relative h-44 sm:h-72 w-full">
          <FoodImage
            src={cover.url}
            alt={restaurant.name}
            fallbackColor={cover.fallbackColor}
            eager
            className="h-full w-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-cocoa via-cocoa/30 to-transparent" />
          <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-caramel px-3 py-1 text-xs font-bold text-cream border border-gold/30 shadow-sm">
              {restaurant.cuisine}
            </span>
            <span
              className={`rounded-md px-3 py-1 text-xs font-bold text-cream shadow-sm ${
                restaurant.is_open ? "bg-olive" : "bg-[#7D241C]"
              }`}
            >
              {restaurant.is_open ? t("discoverOpenNow") : t("discoverClosed")}
            </span>
            {restaurant.potential_injection_sanitized && (
              <span className="inline-flex items-center gap-1 rounded-md bg-espresso/90 px-2.5 py-1 text-[11px] font-semibold text-gold border border-gold/30">
                <ShieldCheck className="h-3.5 w-3.5" /> Untrusted text sanitized
              </span>
            )}
          </div>
        </div>

        <div className="texture-cocoa px-6 sm:px-8 pb-6 pt-2 text-cream flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
              {restaurant.name}
            </h1>
            <p className="mt-1.5 text-sm text-sand/90">{restaurant.description}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
            <span className="inline-flex items-center gap-1 rounded-lg bg-gold text-espresso px-3 py-1.5 font-bold shadow-sm tabular-nums">
              <Star className="h-3.5 w-3.5 fill-cocoa text-cocoa" />
              {restaurant.rating}
            </span>
            <span className="inline-flex items-center gap-1 rounded-lg bg-caramel/90 px-3 py-1.5 text-cream">
              <MapPin className="h-3.5 w-3.5 text-gold" /> {restaurant.city}
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 rounded-lg bg-olive/90 px-3 py-1.5 text-cream">
              <Clock className="h-3.5 w-3.5 text-sand" /> {restaurant.open_hours}
            </span>
          </div>
        </div>
      </div>

      {/* Olive Menu Controls Bar */}
      <div className="mb-6 rounded-2xl texture-olive p-3.5 flex flex-wrap items-center justify-between gap-3 shadow-surface">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="h-4 w-4 text-caramel absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            placeholder={t("menuSearchDishes")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full h-10 rounded-xl border border-caramel/35 bg-cream pl-10 pr-4 text-sm text-espresso placeholder:text-espresso-500/75 focus:border-cocoa focus:outline-none focus:ring-2 focus:ring-gold/40"
          />
        </div>
        <label className="inline-flex items-center gap-2 rounded-xl border border-gold/40 bg-cocoa px-4 py-2 text-xs font-semibold text-cream shadow-sm cursor-pointer">
          <input
            type="checkbox"
            checked={dietaryOnly}
            onChange={(e) => setDietaryOnly(e.target.checked)}
            className="accent-gold"
          />
          <ShieldCheck className="h-3.5 w-3.5 text-gold" />
          {t("menuSafeOnly")}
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
