import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Clock, MapPin, Search, ShieldCheck, Sparkles, Star } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import { getCuisineVisual } from "../lib/cuisineVisuals";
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
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-7">
      {/* Header Banner */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-charcoal-900">
            Explore kitchens
          </h1>
          <p className="mt-1 text-sm text-zinc-500 flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            Personalized for your <strong className="text-charcoal-800 capitalize">{user?.diet}</strong>{" "}
            diet{user?.allergens?.length ? ` · excluding ${user.allergens.join(", ")}` : ""}
          </p>
        </div>
        <Link
          to="/app"
          className="inline-flex items-center gap-1.5 rounded-full bg-charcoal-900 px-4 py-2 text-xs font-bold text-white hover:bg-twiggy-600 transition shadow-sm"
        >
          <Sparkles className="h-3.5 w-3.5" /> Ask Genie instead
        </Link>
      </div>

      {/* Search & Controls */}
      <div className="mb-5 flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            placeholder="Search for dosa, biryani, paneer, or restaurant name..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full h-11 rounded-full border border-zinc-200 bg-white pl-11 pr-4 text-sm shadow-card focus:border-twiggy-400 focus:outline-none focus:ring-4 focus:ring-twiggy-100"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="h-11 rounded-full border border-zinc-200 bg-white px-4 text-xs font-semibold shadow-card focus:border-twiggy-400 focus:outline-none"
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
            className="h-11 w-24 rounded-full border border-zinc-200 bg-white px-4 text-xs font-semibold shadow-card focus:border-twiggy-400 focus:outline-none"
          />
          <select
            value={minRating}
            onChange={(e) => setMinRating(e.target.value)}
            className="h-11 rounded-full border border-zinc-200 bg-white px-4 text-xs font-semibold shadow-card focus:border-twiggy-400 focus:outline-none"
          >
            <option value="">Any rating</option>
            <option value="3.5">3.5+ ★</option>
            <option value="4.0">4.0+ ★</option>
            <option value="4.5">4.5+ ★</option>
          </select>
          <label className="h-11 inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-4 text-xs font-semibold text-zinc-600 shadow-card cursor-pointer">
            <input
              type="checkbox"
              checked={includeClosed}
              onChange={(e) => setIncludeClosed(e.target.checked)}
              className="accent-twiggy-500"
            />
            Show closed
          </label>
        </div>
      </div>

      {/* Cuisine Emoji Filter Strip */}
      <div className="mb-7 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => setCuisine("")}
          className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold border transition ${
            cuisine === ""
              ? "bg-charcoal-900 text-white border-charcoal-900 shadow-sm"
              : "bg-white text-zinc-700 border-zinc-200 hover:border-twiggy-300"
          }`}
        >
          🍽️ All
        </button>
        {cuisines.map((c) => {
          const v = getCuisineVisual(c);
          const active = cuisine === c;
          return (
            <button
              key={c}
              type="button"
              onClick={() => setCuisine(active ? "" : c)}
              className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold border transition ${
                active
                  ? "bg-twiggy-500 text-white border-twiggy-500 shadow-glow"
                  : "bg-white text-zinc-700 border-zinc-200 hover:border-twiggy-300 hover:bg-twiggy-50"
              }`}
            >
              <span>{v.emoji}</span>
              {c}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="overflow-hidden rounded-3xl bg-white border border-zinc-100">
              <div className="h-32 animate-pulse bg-zinc-200/70" />
              <div className="p-5 space-y-2.5">
                <div className="h-4 w-2/3 animate-pulse rounded bg-zinc-200" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-zinc-100" />
              </div>
            </div>
          ))}
        </div>
      ) : restaurants.length === 0 ? (
        <div className="rounded-3xl border border-zinc-200 bg-white p-14 text-center shadow-card">
          <p className="text-4xl mb-3">🔍</p>
          <p className="font-bold text-charcoal-900">No kitchens match those filters</p>
          <p className="mt-1 text-xs text-zinc-500">
            Try raising your max price, switching city, or clearing the cuisine filter.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {restaurants.map((r) => {
            const visual = getCuisineVisual(r.cuisine);
            return (
              <Link
                key={r.id}
                to={`/restaurants/${r.id}`}
                className="group overflow-hidden rounded-3xl border border-zinc-200/80 bg-white shadow-card hover:shadow-soft hover:-translate-y-1 hover:border-twiggy-200 transition flex flex-col"
              >
                {/* Cover Banner */}
                <div
                  className={`relative h-32 bg-gradient-to-br ${visual.gradient} p-4 flex flex-col justify-between`}
                >
                  <div className="flex items-start justify-between">
                    <span className="rounded-full bg-black/25 backdrop-blur px-2.5 py-0.5 text-[10px] font-bold text-white">
                      {r.cuisine}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-xs font-extrabold text-charcoal-900 shadow-sm">
                      <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                      {r.rating}
                    </span>
                  </div>
                  <div className="flex items-end justify-between">
                    <span className="text-5xl drop-shadow-md transition-transform group-hover:scale-110">
                      {visual.emoji}
                    </span>
                    {r.estimated_eta_minutes && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-charcoal-900 shadow-sm">
                        <Clock className="h-3 w-3 text-twiggy-500" /> {r.estimated_eta_minutes} min
                      </span>
                    )}
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-base font-extrabold text-charcoal-900 group-hover:text-twiggy-600 truncate">
                        {r.name}
                      </h2>
                      <span className="text-xs font-bold text-zinc-400 shrink-0">
                        {"₹".repeat(Math.min(4, Math.max(1, r.price_band)))}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-zinc-500 line-clamp-2">{r.description}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between text-[11px]">
                    <span className="inline-flex items-center gap-1 text-zinc-500 font-medium">
                      <MapPin className="h-3 w-3" /> {r.city}
                      {r.distance_km !== undefined ? ` · ${r.distance_km} km` : ""}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-bold ${
                        r.is_open
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-red-50 text-red-600"
                      }`}
                    >
                      {r.is_open ? "Open now" : "Closed"}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};
