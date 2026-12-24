import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Star } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import { getCuisinePhoto } from "../lib/cuisineVisuals";
import type { Restaurant } from "../types";

export const DiscoverPage: React.FC = () => {
  const { user } = useAuth();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const [cuisines, setCuisines] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [city, setCity] = useState(user?.city ?? "");
  const [cuisine, setCuisine] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [minRating, setMinRating] = useState("");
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
        city: city || undefined,
        cuisine: cuisine || undefined,
        max_price: maxPrice ? Number(maxPrice) : undefined,
        min_rating: minRating ? Number(minRating) : undefined,
        include_closed: includeClosed,
        limit: 30,
      })
      .then((res) => setRestaurants(res.restaurants))
      .finally(() => setLoading(false));
  }, [query, city, cuisine, maxPrice, minRating, includeClosed]);

  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-6 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-5">
        <div>
          <h1 className="font-serif text-4xl text-ink">Kitchens</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Filtered for your <span className="font-medium text-ink">{user?.diet}</span> profile
            {user?.allergens?.length ? `, excluding ${user.allergens.join(", ")}` : ""}.
          </p>
        </div>
        <Link
          to="/app"
          className="text-xs font-semibold text-chili-500 hover:underline"
        >
          Ask Twiggy Genie instead →
        </Link>
      </div>

      {/* Filter Bar */}
      <div className="mb-5 flex flex-col lg:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-ink-soft absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            placeholder="Search dish or kitchen name"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full h-10 rounded-lg border border-rule bg-white pl-9 pr-3 text-sm text-ink focus:border-ink focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="h-10 rounded-lg border border-rule bg-white px-3 text-xs font-medium text-ink focus:border-ink focus:outline-none"
          >
            <option value="">All cities</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            type="number"
            placeholder="Max ₹"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="h-10 w-24 rounded-lg border border-rule bg-white px-3 text-xs font-medium text-ink focus:border-ink focus:outline-none"
          />
          <select
            value={minRating}
            onChange={(e) => setMinRating(e.target.value)}
            className="h-10 rounded-lg border border-rule bg-white px-3 text-xs font-medium text-ink focus:border-ink focus:outline-none"
          >
            <option value="">Any rating</option>
            <option value="3.5">3.5+</option>
            <option value="4.0">4.0+</option>
            <option value="4.5">4.5+</option>
          </select>
          <label className="h-10 inline-flex items-center gap-1.5 rounded-lg border border-rule bg-white px-3 text-xs font-medium text-ink-muted cursor-pointer">
            <input
              type="checkbox"
              checked={includeClosed}
              onChange={(e) => setIncludeClosed(e.target.checked)}
              className="accent-ink"
            />
            Closed
          </label>
        </div>
      </div>

      {/* Cuisine Tabs */}
      <div className="mb-8 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => setCuisine("")}
          className={`shrink-0 rounded-md px-3 py-1.5 text-xs font-medium border transition ${
            cuisine === ""
              ? "bg-ink text-white border-ink"
              : "bg-white text-ink-muted border-rule hover:text-ink"
          }`}
        >
          All
        </button>
        {cuisines.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCuisine(cuisine === c ? "" : c)}
            className={`shrink-0 rounded-md px-3 py-1.5 text-xs font-medium border transition ${
              cuisine === c
                ? "bg-ink text-white border-ink"
                : "bg-white text-ink-muted border-rule hover:text-ink"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="space-y-2.5">
              <div className="aspect-[16/10] animate-pulse rounded-lg bg-rule/70" />
              <div className="h-4 w-2/3 animate-pulse rounded bg-rule/70" />
              <div className="h-3 w-1/2 animate-pulse rounded bg-rule/50" />
            </div>
          ))}
        </div>
      ) : restaurants.length === 0 ? (
        <div className="rounded-lg border border-rule bg-white p-12 text-center">
          <p className="text-sm font-semibold text-ink">No kitchens match these filters</p>
          <p className="mt-1 text-xs text-ink-muted">
            Try raising your max price or switching cuisine.
          </p>
        </div>
      ) : (
        <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {restaurants.map((r) => {
            const media = getCuisinePhoto(r.cuisine);
            return (
              <Link
                key={r.id}
                to={`/restaurants/${r.id}`}
                className="group block"
              >
                <div
                  className="relative aspect-[16/10] overflow-hidden rounded-lg border border-rule"
                  style={{ backgroundColor: media.bgFallback }}
                >
                  <img
                    src={media.image}
                    alt={r.name}
                    loading="lazy"
                    className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ${
                      r.is_open ? "" : "grayscale opacity-70"
                    }`}
                  />
                  {!r.is_open && (
                    <span className="absolute bottom-2.5 left-2.5 rounded bg-ink/85 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                      Closed
                    </span>
                  )}
                </div>

                <div className="mt-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="text-[15px] font-semibold text-ink group-hover:text-chili-500 transition truncate">
                      {r.name}
                    </h2>
                    <p className="text-xs text-ink-muted truncate mt-0.5">
                      {r.cuisine} · {r.city}
                      {r.estimated_eta_minutes ? ` · ${r.estimated_eta_minutes} mins` : ""}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-0.5 rounded bg-leaf-50 border border-leaf-100 px-1.5 py-0.5 text-xs font-semibold text-leaf-700 shrink-0 tabular-nums">
                    {r.rating}
                    <Star className="h-2.5 w-2.5 fill-leaf-700 text-leaf-700" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};
