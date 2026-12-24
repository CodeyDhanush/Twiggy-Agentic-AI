import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Clock, MapPin, Search, ShieldAlert, Star } from "lucide-react";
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
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-charcoal-900">Discover Restaurants</h1>
        <p className="text-sm text-stone-500 mt-0.5">
          Live search filtered automatically by your{" "}
          <strong className="text-charcoal-800">{user?.diet}</strong> diet and declared allergens.
        </p>
      </div>

      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-6 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
        <div className="lg:col-span-2 relative">
          <Search className="h-4 w-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            placeholder="Search dish, restaurant, or ID (R001)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-xl border border-stone-300 pl-9 pr-3 py-2 text-xs"
          />
        </div>
        <select
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="rounded-xl border border-stone-300 px-3 py-2 text-xs bg-white"
        >
          <option value="">All Cities</option>
          {cities.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={cuisine}
          onChange={(e) => setCuisine(e.target.value)}
          className="rounded-xl border border-stone-300 px-3 py-2 text-xs bg-white"
        >
          <option value="">All Cuisines</option>
          {cuisines.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <input
          type="number"
          placeholder="Max dish ₹"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
        />
        <div className="flex items-center justify-between gap-2">
          <select
            value={minRating}
            onChange={(e) => setMinRating(e.target.value)}
            className="flex-1 rounded-xl border border-stone-300 px-2 py-2 text-xs bg-white"
          >
            <option value="">Any ⭐</option>
            <option value="3.5">3.5+</option>
            <option value="4.0">4.0+</option>
            <option value="4.5">4.5+</option>
          </select>
          <label className="flex items-center gap-1 text-[11px] text-stone-600 whitespace-nowrap">
            <input
              type="checkbox"
              checked={includeClosed}
              onChange={(e) => setIncludeClosed(e.target.checked)}
            />
            Closed
          </label>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-44 animate-pulse rounded-2xl bg-stone-200/70" />
          ))}
        </div>
      ) : restaurants.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 bg-white p-12 text-center text-sm text-stone-500">
          No open restaurants match your current filters and dietary/allergen rules.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {restaurants.map((r) => (
            <Link
              key={r.id}
              to={`/restaurants/${r.id}`}
              className="group rounded-2xl border border-stone-200 bg-white p-5 shadow-sm hover:border-twiggy-300 hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-[10px] font-semibold text-stone-400">
                      {r.id}
                    </span>
                    <h2 className="font-bold text-charcoal-900 group-hover:text-twiggy-700">
                      {r.name}
                    </h2>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700">
                    <Star className="h-3 w-3 fill-emerald-600 text-emerald-600" />
                    {r.rating}
                  </span>
                </div>
                <p className="mt-1 text-xs font-medium text-twiggy-700">{r.cuisine}</p>
                <p className="mt-2 text-xs text-stone-500 line-clamp-2">{r.description}</p>
                {r.potential_injection_sanitized && (
                  <p className="mt-2 inline-flex items-center gap-1 rounded-md bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                    <ShieldAlert className="h-3 w-3" /> Untrusted text sanitized
                  </p>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-500">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3 w-3" /> {r.city}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-charcoal-800">
                  <Clock className="h-3 w-3 text-twiggy-600" /> ~{r.estimated_eta_minutes}m
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 font-semibold ${
                    r.is_open ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
                  }`}
                >
                  {r.is_open ? "Open" : "Closed"}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
