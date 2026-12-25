import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Clock, MapPin, Star } from "lucide-react";
import { getCuisinePhoto } from "../lib/foodMedia";
import type { Restaurant } from "../types";
import { FoodImage } from "./ui/Primitives";

export const RestaurantCard: React.FC<{ restaurant: Restaurant; index?: number }> = ({
  restaurant: r,
  index = 0,
}) => {
  const media = getCuisinePhoto(r.cuisine);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: Math.min(index * 0.03, 0.24) }}
      whileHover={{ y: -3 }}
      className="h-full"
    >
      <Link
        to={`/restaurants/${r.id}`}
        className="group flex flex-col h-full overflow-hidden rounded-2xl border border-border bg-white shadow-surface hover:shadow-elevated hover:border-forest-200 transition-all duration-300"
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden">
          <FoodImage
            src={media.url}
            alt={r.name}
            fallbackColor={media.fallbackColor}
            eager={index < 9}
            className={`h-full w-full transition-transform duration-500 group-hover:scale-105 ${
              r.is_open ? "" : "grayscale opacity-75"
            }`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/5 to-transparent" />

          <div className="absolute top-3 left-3 flex items-center gap-1.5">
            <span className="rounded-full bg-white/95 backdrop-blur px-2.5 py-0.5 text-[11px] font-medium text-charcoal shadow-sm">
              {r.cuisine}
            </span>
          </div>

          <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-forest-800/95 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-sm tabular-nums">
            <Star className="h-3 w-3 fill-tangerine-500 text-tangerine-500" />
            {r.rating}
          </span>

          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] font-medium text-white">
            <span
              className={`rounded-full px-2.5 py-0.5 ${
                r.is_open ? "bg-emerald-600/90" : "bg-charcoal-900/85"
              }`}
            >
              {r.is_open ? "Open now" : "Closed"}
            </span>
            {r.estimated_eta_minutes !== undefined && (
              <span className="inline-flex items-center gap-1 rounded-full bg-black/50 backdrop-blur px-2.5 py-0.5 tabular-nums">
                <Clock className="h-3 w-3" /> {r.estimated_eta_minutes} min
              </span>
            )}
          </div>
        </div>

        <div className="flex-1 p-4 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-heading text-[15px] font-semibold text-charcoal group-hover:text-forest-800 transition-colors truncate">
                {r.name}
              </h3>
              <span className="text-xs font-medium text-charcoal-500 shrink-0">
                {"₹".repeat(Math.min(4, Math.max(1, r.price_band)))}
              </span>
            </div>
            <p className="mt-1 text-xs text-charcoal-500 line-clamp-2 leading-relaxed">
              {r.description}
            </p>
          </div>

          <div className="pt-2.5 border-t border-border/70 flex items-center justify-between text-[11px] text-charcoal-500">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3 text-forest-700" />
              {r.city}
              {r.distance_km !== undefined ? ` · ${r.distance_km} km` : ""}
            </span>
            <span className="font-medium text-forest-800 group-hover:translate-x-0.5 transition-transform">
              View menu →
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};
