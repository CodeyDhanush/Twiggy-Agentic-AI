import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ChevronDown, Compass, Search, Sparkles } from "lucide-react";
import { RestaurantCard } from "../components/RestaurantCard";
import { Button, EmptyState, LoadingSkeleton } from "../components/ui/Primitives";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import type { Restaurant } from "../types";

export const DiscoverPage: React.FC = () => {
  const { user } = useAuth();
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

  useEffect(() => {
    void api.restaurantMeta().then((m) => {
      setCities(m.cities);
      setCuisines(m.cuisines);
    });
  }, []);

  useEffect(() => {
    setLoading(true);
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
      .then((res) => setRestaurants(res.restaurants))
      .finally(() => setLoading(false));
  }, [query, city, cuisine, dietFilter, maxPrice, minRating, maxEta, includeClosed]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="mx-auto max-w-7xl px-4 sm:px-6 py-8"
    >
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-charcoal">
            Discover your next favourite meal.
          </h1>
          <p className="mt-1.5 text-sm text-charcoal-500">
            Explore kitchens selected around your taste
            {user ? ` (${user.diet}${user.allergens.length ? `, excluding ${user.allergens.join(", ")}` : ""})` : ""}.
          </p>
        </div>
        <Link to="/app">
          <Button variant="forest" size="sm">
            <Sparkles className="h-3.5 w-3.5 text-[#F8B690]" />
            Ask Genie instead
          </Button>
        </Link>
      </div>

      {/* Search & Filter Surface */}
      <div className="mb-6 rounded-2xl border border-border bg-white p-4 shadow-surface space-y-3">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-charcoal-500/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              placeholder="Search restaurants or dishes..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full h-11 rounded-xl border border-border bg-ivory pl-10 pr-4 text-sm text-charcoal placeholder:text-charcoal-500/60 focus:border-forest-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-100"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <select
                aria-label="Filter by city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="h-11 appearance-none rounded-xl border border-border bg-ivory pl-3.5 pr-8 py-0 leading-[2.75rem] text-xs font-medium text-charcoal focus:border-forest-800 focus:outline-none"
              >
                <option value="">All cities</option>
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none h-3.5 w-3.5 text-charcoal-500 absolute right-2.5 top-1/2 -translate-y-1/2" />
            </div>
            <input
              type="number"
              aria-label="Maximum dish price"
              placeholder="Max ₹"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="h-11 w-24 rounded-xl border border-border bg-ivory px-3 text-xs font-medium text-charcoal focus:border-forest-800 focus:outline-none"
            />
            <div className="relative">
              <select
                aria-label="Minimum rating"
                value={minRating}
                onChange={(e) => setMinRating(e.target.value)}
                className="h-11 appearance-none rounded-xl border border-border bg-ivory pl-3.5 pr-8 py-0 leading-[2.75rem] text-xs font-medium text-charcoal focus:border-forest-800 focus:outline-none"
              >
                <option value="">Any rating</option>
                <option value="3.5">3.5+ rating</option>
                <option value="4.0">4.0+ rating</option>
                <option value="4.5">4.5+ rating</option>
              </select>
              <ChevronDown className="pointer-events-none h-3.5 w-3.5 text-charcoal-500 absolute right-2.5 top-1/2 -translate-y-1/2" />
            </div>
            <div className="relative">
              <select
                aria-label="Maximum delivery ETA"
                value={maxEta}
                onChange={(e) => setMaxEta(e.target.value)}
                className="h-11 appearance-none rounded-xl border border-border bg-ivory pl-3.5 pr-8 py-0 leading-[2.75rem] text-xs font-medium text-charcoal focus:border-forest-800 focus:outline-none"
              >
                <option value="">Any ETA</option>
                <option value="30">Under 30 min</option>
                <option value="45">Under 45 min</option>
                <option value="60">Under 60 min</option>
              </select>
              <ChevronDown className="pointer-events-none h-3.5 w-3.5 text-charcoal-500 absolute right-2.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>
        </div>

        {/* Quick Chips Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCuisine("")}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition border ${
                cuisine === ""
                  ? "bg-forest-800 text-white border-forest-800"
                  : "bg-white text-charcoal-600 border-border hover:bg-sage-50"
              }`}
            >
              All cuisines
            </button>
            {cuisines.map((c) => {
              const active = cuisine === c;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCuisine(active ? "" : c)}
                  className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition border ${
                    active
                      ? "bg-forest-800 text-white border-forest-800"
                      : "bg-white text-charcoal-600 border-border hover:bg-sage-50"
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
              className={`rounded-lg px-2.5 py-1 text-[11px] font-medium border transition ${
                dietFilter === "veg"
                  ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                  : "bg-white border-border text-charcoal-500 hover:text-charcoal"
              }`}
            >
              Vegetarian
            </button>
            <button
              type="button"
              onClick={() => setDietFilter((v) => (v === "jain" ? "" : "jain"))}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-medium border transition ${
                dietFilter === "jain"
                  ? "bg-sage-100 border-forest-200 text-forest-800"
                  : "bg-white border-border text-charcoal-500 hover:text-charcoal"
              }`}
            >
              Jain-friendly
            </button>
            <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-charcoal-600 cursor-pointer ml-1">
              <input
                type="checkbox"
                checked={includeClosed}
                onChange={(e) => setIncludeClosed(e.target.checked)}
                className="accent-forest-800"
              />
              Show closed
            </label>
          </div>
        </div>
      </div>

      {/* Results Grid */}
      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-border bg-white overflow-hidden">
              <LoadingSkeleton className="aspect-[16/10] rounded-none" />
              <div className="p-4 space-y-2.5">
                <LoadingSkeleton className="h-4 w-2/3" />
                <LoadingSkeleton className="h-3 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : restaurants.length === 0 ? (
        <div className="rounded-2xl border border-border bg-white shadow-surface">
          <EmptyState
            icon={<Compass className="h-5 w-5" />}
            title="No matching kitchens"
            description="Try selecting All cities, increasing max price, or clearing your cuisine filter."
            action={
              <Button
                variant="secondary"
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
                Reset filters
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
    </motion.div>
  );
};
