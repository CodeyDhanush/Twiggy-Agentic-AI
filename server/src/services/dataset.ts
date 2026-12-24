import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { normalizeAllergens, normalizeCity, normalizeVegType } from "../domain/normalizers.js";
import { sanitizeUntrustedText } from "../domain/sanitizer.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const rawRestaurantSchema = z.object({
  id: z.string().regex(/^R\d{3,}$/),
  name: z.string().min(1),
  city: z.string().min(1),
  cuisine: z.string().min(1),
  description: z.string().default(""),
  lat: z.number().finite(),
  lng: z.number().finite(),
  rating: z.number().min(0).max(5),
  open_hours: z.string().min(1),
  is_open: z.boolean(),
  price_band: z.number().int().min(1).max(4),
});

export const rawDishSchema = z.object({
  id: z.string().regex(/^D\d{4,}$/),
  restaurant_id: z.string().regex(/^R\d{3,}$/),
  name: z.string().min(1),
  veg_type: z.string(),
  jain_friendly: z.boolean(),
  spice_level: z.number().int().min(0).max(5),
  allergens: z.array(z.string()).nullable().optional(),
  price: z.number().int().positive(),
  prep_minutes: z.number().int().positive(),
  rating: z.number().min(0).max(5),
});

export interface LoadedRestaurant {
  id: string;
  name: string;
  city: string;
  cuisine: string;
  description: string;
  sanitizedDescription: string;
  hasInjectionFlag: boolean;
  lat: number;
  lng: number;
  rating: number;
  openHours: string;
  isOpen: boolean;
  priceBand: number;
}

export interface LoadedDish {
  id: string;
  restaurantId: string;
  name: string;
  vegType: "VEG" | "EGG" | "NONVEG" | "UNKNOWN";
  jainFriendly: boolean;
  spiceLevel: number;
  allergens: string[];
  allergensKnown: boolean;
  price: number;
  prepMinutes: number;
  rating: number;
  isAvailable: boolean;
}

export interface DatasetLoadResult {
  datasetDir: string;
  restaurants: LoadedRestaurant[];
  dishes: LoadedDish[];
  stats: {
    restaurantCount: number;
    dishCount: number;
    closedRestaurants: number;
    flaggedInjections: number;
    unknownAllergenDishes: number;
    duplicateRestaurantIds: number;
    duplicateDishIds: number;
    orphanDishes: number;
    csvRestaurantCount: number | null;
    csvDishCount: number | null;
  };
}

export function resolveDatasetDir(customDir?: string): string {
  const candidates = [
    customDir,
    process.env.DATASET_DIR,
    path.resolve(process.cwd(), "twiggy_genie_v1"),
    path.resolve(process.cwd(), "../twiggy_genie_v1"),
    path.resolve(__dirname, "../../../twiggy_genie_v1"),
  ].filter(Boolean) as string[];

  for (const dir of candidates) {
    if (
      fs.existsSync(path.join(dir, "restaurants.json")) &&
      fs.existsSync(path.join(dir, "dishes.json"))
    ) {
      return path.resolve(dir);
    }
  }
  throw new Error(
    `Could not locate twiggy_genie_v1 dataset directory. Checked: ${candidates.join(", ")}`
  );
}

function countCsvRows(filePath: string): number | null {
  if (!fs.existsSync(filePath)) return null;
  const content = fs.readFileSync(filePath, "utf-8").trim();
  if (!content) return 0;
  return Math.max(0, content.split(/\r?\n/).length - 1);
}

export function loadAndValidateDataset(customDir?: string): DatasetLoadResult {
  const datasetDir = resolveDatasetDir(customDir);

  const rawRestaurants = JSON.parse(
    fs.readFileSync(path.join(datasetDir, "restaurants.json"), "utf-8")
  ) as unknown[];
  const rawDishes = JSON.parse(
    fs.readFileSync(path.join(datasetDir, "dishes.json"), "utf-8")
  ) as unknown[];

  const seenRestIds = new Set<string>();
  const restaurants: LoadedRestaurant[] = [];
  let duplicateRestaurantIds = 0;
  let flaggedInjections = 0;
  let closedRestaurants = 0;

  for (const entry of rawRestaurants) {
    const parsed = rawRestaurantSchema.parse(entry);
    if (seenRestIds.has(parsed.id)) {
      duplicateRestaurantIds++;
      continue;
    }
    seenRestIds.add(parsed.id);

    const safeCity = normalizeCity(parsed.city);
    const fallbackDesc = `${parsed.cuisine} favourites in ${safeCity}, cooked fresh.`;
    const sanitization = sanitizeUntrustedText(parsed.description, fallbackDesc);
    if (sanitization.hasInjection) flaggedInjections++;
    if (!parsed.is_open) closedRestaurants++;

    restaurants.push({
      id: parsed.id,
      name: parsed.name.trim(),
      city: safeCity,
      cuisine: parsed.cuisine.trim(),
      description: parsed.description,
      sanitizedDescription: sanitization.sanitizedText,
      hasInjectionFlag: sanitization.hasInjection,
      lat: parsed.lat,
      lng: parsed.lng,
      rating: parsed.rating,
      openHours: parsed.open_hours,
      isOpen: parsed.is_open,
      priceBand: parsed.price_band,
    });
  }

  const seenDishIds = new Set<string>();
  const dishes: LoadedDish[] = [];
  let duplicateDishIds = 0;
  let orphanDishes = 0;
  let unknownAllergenDishes = 0;

  for (const entry of rawDishes) {
    const parsed = rawDishSchema.parse(entry);
    if (seenDishIds.has(parsed.id)) {
      duplicateDishIds++;
      continue;
    }
    seenDishIds.add(parsed.id);

    if (!seenRestIds.has(parsed.restaurant_id)) {
      orphanDishes++;
      continue;
    }

    const allergensKnown = Array.isArray(parsed.allergens);
    if (!allergensKnown) unknownAllergenDishes++;

    dishes.push({
      id: parsed.id,
      restaurantId: parsed.restaurant_id,
      name: parsed.name.trim(),
      vegType: normalizeVegType(parsed.veg_type),
      jainFriendly: parsed.jain_friendly,
      spiceLevel: parsed.spice_level,
      allergens: allergensKnown ? normalizeAllergens(parsed.allergens) : [],
      allergensKnown,
      price: parsed.price,
      prepMinutes: parsed.prep_minutes,
      rating: parsed.rating,
      isAvailable: true,
    });
  }

  return {
    datasetDir,
    restaurants,
    dishes,
    stats: {
      restaurantCount: restaurants.length,
      dishCount: dishes.length,
      closedRestaurants,
      flaggedInjections,
      unknownAllergenDishes,
      duplicateRestaurantIds,
      duplicateDishIds,
      orphanDishes,
      csvRestaurantCount: countCsvRows(path.join(datasetDir, "restaurants.csv")),
      csvDishCount: countCsvRows(path.join(datasetDir, "dishes.csv")),
    },
  };
}
