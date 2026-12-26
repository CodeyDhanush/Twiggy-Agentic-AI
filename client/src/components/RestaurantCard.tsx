import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Clock, MapPin, Star } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { getCuisinePhoto } from "../lib/foodMedia";
import type { Restaurant } from "../types";
import { FoodImage } from "./ui/Primitives";

export const RestaurantCard: React.FC<{ restaurant: Restaurant; index?: number }> = ({
  restaurant: r,
  index = 0,
}) => {
  const { t } = useLanguage();
  const media = getCuisinePhoto(r.cuisine, index);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: Math.min(index * 0.03, 0.24) }}
      whileHover={{ y: -4 }}
      className="h-full"
    >
      <Link
        to={`/restaurants/${r.id}`}
        className="group flex flex-col h-full overflow-hidden rounded-2xl border border-caramel/35 bg-sand-light shadow-surface hover:shadow-elevated hover:border-cocoa transition-all duration-300"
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
          <div className="absolute inset-0 bg-gradient-to-t from-cocoa/80 via-cocoa/15 to-transparent" />

          <div className="absolute top-3 left-3 flex items-center gap-1.5">
            <span className="rounded-md bg-caramel/95 backdrop-blur px-2.5 py-0.5 text-[11px] font-semibold text-cream shadow-sm border border-gold/25">
              {r.cuisine}
            </span>
          </div>

          <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-md bg-gold px-2.5 py-0.5 text-[11px] font-bold text-espresso shadow-sm tabular-nums">
            <Star className="h-3 w-3 fill-cocoa text-cocoa" />
            {r.rating}
          </span>

          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] font-semibold">
            <span
              className={`rounded-md px-2.5 py-0.5 ${
                r.is_open
                  ? "bg-olive text-cream border border-cream/25"
                  : "bg-espresso text-sand/85 border border-sand/20"
              }`}
            >
              {r.is_open ? t("discoverOpenNow") : t("discoverClosed")}
            </span>
            {r.estimated_eta_minutes !== undefined && (
              <span className="inline-flex items-center gap-1 rounded-md bg-terracotta px-2.5 py-0.5 text-cream tabular-nums shadow-sm">
                <Clock className="h-3 w-3" /> {r.estimated_eta_minutes} min
              </span>
            )}
          </div>
        </div>

        <div className="flex-1 p-4 flex flex-col justify-between gap-3 bg-sand-light">
          <div>
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-heading text-[15px] font-bold text-cocoa group-hover:text-terracotta transition-colors truncate">
                {r.name}
              </h3>
              <span className="text-xs font-bold text-caramel shrink-0">
                {"₹".repeat(Math.min(4, Math.max(1, r.price_band)))}
              </span>
            </div>
            <p className="mt-1 text-xs text-espresso-600 line-clamp-2 leading-relaxed">
              {r.description}
            </p>
          </div>

          <div className="pt-2.5 border-t border-caramel/25 flex items-center justify-between text-[11px]">
            <span className="inline-flex items-center gap-1 font-medium text-espresso-700">
              <MapPin className="h-3 w-3 text-caramel" />
              {r.city}
              {r.distance_km !== undefined ? ` · ${r.distance_km} km` : ""}
            </span>
            <span className="font-bold text-cocoa group-hover:text-terracotta group-hover:translate-x-0.5 transition-all">
              {t("discoverViewMenu")}
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};
