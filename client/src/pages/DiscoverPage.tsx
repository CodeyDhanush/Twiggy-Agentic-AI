import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Compass, Search, Sparkles } from "lucide-react";
import { RestaurantCard } from "../components/RestaurantCard";
import { Button, EmptyState, LoadingSkeleton, Select } from "../components/ui/Primitives";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { api } from "../lib/api";
import type { Restaurant } from "../types";

const CHIP_ACTIVE_TONES = [
  "bg-cocoa text-cream border-gold/50",
  "bg-caramel text-cream border-cream/30",
  "bg-terracotta text-cream border-cream/30",
];

const CHIP_IDLE_TONES = [
  "bg-cream text-cocoa border-caramel/35 hover:bg-sand-light",
  "bg-sand-light text-espresso border-caramel/35 hover:bg-cream",
];

export const DiscoverPage: React.FC = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const [cuisines, setCuisines] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [city, setCity] = useState(user?.city ?? "");
  const [cuisine, setCuisine] = useState("");
  const [dietFilter, setDietFilter] = useState<"" | "veg" | "jain">("");
  const [maxPrice, setMaxPrice] = useState("");
  const [minRating, setMinRating] = useState("");
  const [maxEta, setMaxEta] = useState("");
  const [includeClosed, setIncludeClosed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  useEffect(() => {
    void api
      .restaurantMeta()
      .then((m) => {
        setCities(m.cities);
        setCuisines(m.cuisines);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setFetchError(null);
    void api
      .searchRestaurants({
        query: query || undefined,
        city: city || "all",
        cuisine: cuisine || undefined,
        dietary: dietFilter || undefined,
        max_price: maxPrice ? Number(maxPrice) : undefined,
        min_rating: minRating ? Number(minRating) : undefined,
        max_eta_minutes: maxEta ? Number(maxEta) : undefined,
        include_closed: includeClosed,
        limit: 30,
      })
      .then((res) => {
        if (active) setRestaurants(res.restaurants);
      })
      .catch((err) => {
        if (active) setFetchError(err instanceof Error ? err.message : "Could not load kitchens.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [query, city, cuisine, dietFilter, maxPrice, minRating, maxEta, includeClosed]);

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
      {/* Deep Cocoa Marketplace Hero */}
      <section className="texture-cocoa text-cream border-b-4 border-gold/55">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 sm:py-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] text-gold">
              {t("discoverBadge")}
            </p>
            <h1 className="mt-1 font-display text-2xl sm:text-5xl font-bold tracking-tight leading-tight">
              {t("discoverTitle")}
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-sand/90 max-w-xl">
              {t("discoverSub")}
              {user
                ? ` — ${user.diet}${user.allergens.length ? ` · ${user.allergens.join(", ")}` : ""}.`
                : "."}
            </p>
          </div>
          <Link to="/app">
            <Button variant="primary" size="md">
              <Sparkles className="h-4 w-4 text-gold" />
              {t("discoverAskGenie")}
            </Button>
          </Link>
        </div>
      </section>

      {/* Olive Taupe Filter Panel */}
      <section className="texture-olive border-b border-olive-800/40">
        <div className="mx-auto max-w-7xl px-3 sm:px-6 py-3.5 sm:py-5 space-y-2.5 sm:space-y-3.5">
          <div className="flex flex-col lg:flex-row gap-2.5 sm:gap-3">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-caramel absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                placeholder={t("discoverSearchPlaceholder")}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full h-10 sm:h-11 rounded-xl border border-caramel/40 bg-cream pl-10 pr-4 text-xs sm:text-sm text-espresso placeholder:text-espresso-500/75 focus:border-cocoa focus:outline-none focus:ring-2 focus:ring-gold/40 shadow-sm"
              />
            </div>
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
              <Select
                ariaLabel={t("discoverAllCities")}
                size="sm"
                tone="cream"
                className="sm:min-w-[126px]"
                value={city}
                onChange={setCity}
                options={[
                  { value: "", label: t("discoverAllCities") },
                  ...cities.map((c) => ({ value: c, label: c })),
                ]}
              />
              <input
                type="number"
                aria-label={t("discoverMaxPrice")}
                placeholder={t("discoverMaxPrice")}
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="h-11 w-full sm:w-24 rounded-xl border border-caramel/40 bg-cream px-3 text-xs font-semibold text-espresso placeholder:text-espresso-500/75 focus:border-cocoa focus:outline-none shadow-sm"
              />
              <Select
                ariaLabel={t("discoverAnyRating")}
                size="sm"
                tone="cream"
                className="min-w-[124px]"
                value={minRating}
                onChange={setMinRating}
                options={[
                  { value: "", label: t("discoverAnyRating") },
                  { value: "3.5", label: "3.5+" },
                  { value: "4.0", label: "4.0+" },
                  { value: "4.5", label: "4.5+" },
                ]}
              />
              <Select
                ariaLabel={t("discoverAnyEta")}
                size="sm"
                tone="cream"
                className="min-w-[128px]"
                value={maxEta}
                onChange={setMaxEta}
                options={[
                  { value: "", label: t("discoverAnyEta") },
                  { value: "30", label: "≤ 30 min" },
                  { value: "45", label: "≤ 45 min" },
                  { value: "60", label: "≤ 60 min" },
                ]}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCuisine("")}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition border shadow-sm ${
                  cuisine === ""
                    ? "bg-cocoa text-cream border-gold/50"
                    : "bg-cream text-cocoa border-caramel/35 hover:bg-sand-light"
                }`}
              >
                {t("discoverAllCuisines")}
              </button>
              {cuisines.map((c, idx) => {
                const active = cuisine === c;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCuisine(active ? "" : c)}
                    className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition border shadow-sm ${
                      active
                        ? CHIP_ACTIVE_TONES[idx % CHIP_ACTIVE_TONES.length]
                        : CHIP_IDLE_TONES[idx % CHIP_IDLE_TONES.length]
                    }`}
                  >
                    {c}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setDietFilter((v) => (v === "veg" ? "" : "veg"))}
                className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold border transition ${
                  dietFilter === "veg"
                    ? "bg-cocoa border-gold/50 text-gold"
                    : "bg-cream/90 border-caramel/30 text-cocoa hover:bg-cream"
                }`}
              >
                {t("discoverVeg")}
              </button>
              <button
                type="button"
                onClick={() => setDietFilter((v) => (v === "jain" ? "" : "jain"))}
                className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold border transition ${
                  dietFilter === "jain"
                    ? "bg-caramel border-cream/30 text-cream"
                    : "bg-cream/90 border-caramel/30 text-cocoa hover:bg-cream"
                }`}
              >
                {t("discoverJain")}
              </button>
              <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-cream cursor-pointer ml-1">
                <input
                  type="checkbox"
                  checked={includeClosed}
                  onChange={(e) => setIncludeClosed(e.target.checked)}
                  className="accent-cocoa"
                />
                {t("discoverShowClosed")}
              </label>
            </div>
          </div>
        </div>
      </section>

      {/* Warm Sand Marketplace Grid */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-8 pb-16">
        {fetchError && (
          <div className="mb-5 rounded-xl border border-[#8E2A1E]/40 bg-[#F4DFD8] px-4 py-3 text-xs font-semibold text-[#7D241C]">
            {fetchError}
          </div>
        )}

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-2xl border border-caramel/30 bg-sand-light overflow-hidden">
                <LoadingSkeleton className="aspect-[16/10] rounded-none" />
                <div className="p-4 space-y-2.5">
                  <LoadingSkeleton className="h-4 w-2/3" />
                  <LoadingSkeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : restaurants.length === 0 ? (
          <div className="rounded-2xl border border-caramel/35 bg-cream shadow-surface">
            <EmptyState
              icon={<Compass className="h-5 w-5" />}
              title={t("discoverEmptyTitle")}
              description={t("discoverEmptySub")}
              action={
                <Button
                  variant="caramel"
                  size="sm"
                  onClick={() => {
                    setQuery("");
                    setCity("");
                    setCuisine("");
                    setDietFilter("");
                    setMaxPrice("");
                    setMinRating("");
                    setMaxEta("");
                  }}
                >
                  {t("discoverReset")}
                </Button>
              }
            />
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {restaurants.map((r, idx) => (
              <RestaurantCard key={r.id} restaurant={r} index={idx} />
            ))}
          </div>
        )}
      </section>
    </motion.div>
  );
};
