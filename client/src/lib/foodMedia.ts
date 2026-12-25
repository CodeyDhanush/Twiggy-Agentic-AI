export interface FoodPhotoMeta {
  url: string;
  alt: string;
  fallbackColor: string;
}

export const FOOD_PHOTOS = {
  heroSpread:
    "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1400&q=80",
  thali:
    "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=1200&q=80",
  biryani:
    "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=900&q=80",
  biryani2:
    "https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=900&q=80",
  biryani3:
    "https://images.unsplash.com/photo-1642821373181-696a54913e93?auto=format&fit=crop&w=900&q=80",
  southIndian:
    "https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=900&q=80",
  southIndian2:
    "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=900&q=80",
  dosa:
    "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=900&q=80",
  northIndian:
    "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=900&q=80",
  northIndian2:
    "https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?auto=format&fit=crop&w=900&q=80",
  northIndian3:
    "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=900&q=80",
  paneer:
    "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=900&q=80",
  chinese:
    "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=900&q=80",
  chinese2:
    "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=900&q=80",
  chinese3:
    "https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&w=900&q=80",
  streetFood:
    "https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=900&q=80",
  streetFood2:
    "https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?auto=format&fit=crop&w=900&q=80",
  streetFood3:
    "https://images.unsplash.com/photo-1567337710282-00832b415979?auto=format&fit=crop&w=900&q=80",
  desserts:
    "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=900&q=80",
  desserts2:
    "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=80",
  desserts3:
    "https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&w=900&q=80",
  healthy:
    "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=80",
  healthy2:
    "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80",
  healthy3:
    "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=900&q=80",
  seafood:
    "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=900&q=80",
  seafood2:
    "https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?auto=format&fit=crop&w=900&q=80",
  seafood3:
    "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=900&q=80",
};

const CUISINE_POOLS: Record<string, FoodPhotoMeta[]> = {
  biryani: [
    { url: FOOD_PHOTOS.biryani, alt: "Aromatic Indian biryani", fallbackColor: "#995F2F" },
    { url: FOOD_PHOTOS.biryani2, alt: "Hyderabadi spiced biryani", fallbackColor: "#78371B" },
    { url: FOOD_PHOTOS.biryani3, alt: "Royal dum biryani bowl", fallbackColor: "#622B14" },
  ],
  "south indian": [
    { url: FOOD_PHOTOS.dosa, alt: "Crispy golden masala dosa", fallbackColor: "#995F2F" },
    { url: FOOD_PHOTOS.southIndian, alt: "Idli vada sambar platter", fallbackColor: "#978F66" },
    { url: FOOD_PHOTOS.southIndian2, alt: "Classic South Indian breakfast", fallbackColor: "#8B4424" },
  ],
  "north indian": [
    { url: FOOD_PHOTOS.northIndian, alt: "North Indian curry and naan", fallbackColor: "#78371B" },
    { url: FOOD_PHOTOS.northIndian2, alt: "Rich spiced masala gravy", fallbackColor: "#622B14" },
    { url: FOOD_PHOTOS.northIndian3, alt: "Butter masala bowl", fallbackColor: "#995F2F" },
    { url: FOOD_PHOTOS.paneer, alt: "Creamy paneer curry", fallbackColor: "#8B4424" },
  ],
  chinese: [
    { url: FOOD_PHOTOS.chinese, alt: "Wok-tossed Hakka noodles", fallbackColor: "#622B14" },
    { url: FOOD_PHOTOS.chinese2, alt: "Savory ramen noodle bowl", fallbackColor: "#78371B" },
    { url: FOOD_PHOTOS.chinese3, alt: "Stir-fried spicy noodles", fallbackColor: "#995F2F" },
  ],
  healthy: [
    { url: FOOD_PHOTOS.healthy, alt: "Fresh seasonal grain bowl", fallbackColor: "#7D7652" },
    { url: FOOD_PHOTOS.healthy2, alt: "Vibrant protein salad bowl", fallbackColor: "#978F66" },
    { url: FOOD_PHOTOS.healthy3, alt: "Garden harvest meal", fallbackColor: "#645E41" },
  ],
  desserts: [
    { url: FOOD_PHOTOS.desserts2, alt: "Artisanal chocolate cake", fallbackColor: "#622B14" },
    { url: FOOD_PHOTOS.desserts3, alt: "Layered patisserie dessert", fallbackColor: "#995F2F" },
    { url: FOOD_PHOTOS.desserts, alt: "Glazed sweet pastries", fallbackColor: "#8B4424" },
  ],
  seafood: [
    { url: FOOD_PHOTOS.seafood2, alt: "Coastal grilled prawns", fallbackColor: "#645E41" },
    { url: FOOD_PHOTOS.seafood, alt: "Seaside dining platter", fallbackColor: "#7D7652" },
    { url: FOOD_PHOTOS.seafood3, alt: "Spiced coastal dumplings", fallbackColor: "#622B14" },
  ],
  "street food": [
    { url: FOOD_PHOTOS.streetFood, alt: "Mumbai style pav bhaji", fallbackColor: "#622B14" },
    { url: FOOD_PHOTOS.streetFood2, alt: "Crispy samosas with chutney", fallbackColor: "#995F2F" },
    { url: FOOD_PHOTOS.streetFood3, alt: "Indian street food thali", fallbackColor: "#78371B" },
  ],
};

function stableIndex(seed: string | number | undefined, mod: number): number {
  if (mod <= 1 || seed === undefined) return 0;
  if (typeof seed === "number") return Math.abs(seed) % mod;
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return h % mod;
}

export function getCuisinePhoto(cuisine?: string, seed?: string | number): FoodPhotoMeta {
  if (!cuisine) {
    return { url: FOOD_PHOTOS.thali, alt: "Fresh Indian meal", fallbackColor: "#978F66" };
  }
  const pool = CUISINE_POOLS[cuisine.trim().toLowerCase()];
  if (!pool || pool.length === 0) {
    return { url: FOOD_PHOTOS.thali, alt: cuisine, fallbackColor: "#978F66" };
  }
  return pool[stableIndex(seed, pool.length)];
}

export function getDishPhoto(name: string, cuisine?: string, seed?: string | number): FoodPhotoMeta {
  const n = name.toLowerCase();
  if (n.includes("dosa")) return { url: FOOD_PHOTOS.dosa, alt: name, fallbackColor: "#995F2F" };
  if (n.includes("idli") || n.includes("vada") || n.includes("upma") || n.includes("pongal")) {
    return { url: FOOD_PHOTOS.southIndian, alt: name, fallbackColor: "#978F66" };
  }
  if (n.includes("biryani") || n.includes("pulao") || n.includes("rice")) {
    const pool = CUISINE_POOLS.biryani;
    return { ...pool[stableIndex(seed ?? name, pool.length)], alt: name };
  }
  if (n.includes("paneer") || n.includes("palak") || n.includes("kadai")) {
    return { url: FOOD_PHOTOS.paneer, alt: name, fallbackColor: "#995F2F" };
  }
  if (n.includes("noodle") || n.includes("hakka") || n.includes("manchurian") || n.includes("chilli")) {
    const pool = CUISINE_POOLS.chinese;
    return { ...pool[stableIndex(seed ?? name, pool.length)], alt: name };
  }
  if (n.includes("salad") || n.includes("bowl") || n.includes("soup") || n.includes("wrap")) {
    const pool = CUISINE_POOLS.healthy;
    return { ...pool[stableIndex(seed ?? name, pool.length)], alt: name };
  }
  if (n.includes("prawn") || n.includes("fish") || n.includes("shrimp") || n.includes("crab")) {
    const pool = CUISINE_POOLS.seafood;
    return { ...pool[stableIndex(seed ?? name, pool.length)], alt: name };
  }
  if (
    n.includes("kulfi") ||
    n.includes("cake") ||
    n.includes("jamun") ||
    n.includes("halwa") ||
    n.includes("sweet") ||
    n.includes("brownie") ||
    n.includes("ice cream")
  ) {
    const pool = CUISINE_POOLS.desserts;
    return { ...pool[stableIndex(seed ?? name, pool.length)], alt: name };
  }
  if (n.includes("chaat") || n.includes("samosa") || n.includes("puri") || n.includes("tikki") || n.includes("bhaji")) {
    const pool = CUISINE_POOLS["street food"];
    return { ...pool[stableIndex(seed ?? name, pool.length)], alt: name };
  }
  if (n.includes("dal") || n.includes("curry") || n.includes("masala") || n.includes("chicken") || n.includes("thali")) {
    const pool = CUISINE_POOLS["north indian"];
    return { ...pool[stableIndex(seed ?? name, pool.length)], alt: name };
  }
  return getCuisinePhoto(cuisine, seed ?? name);
}

const ALL_VERIFIED_FOOD_POOL: FoodPhotoMeta[] = [
  { url: FOOD_PHOTOS.biryani, alt: "Aromatic Indian biryani", fallbackColor: "#995F2F" },
  { url: FOOD_PHOTOS.biryani2, alt: "Hyderabadi spiced biryani", fallbackColor: "#78371B" },
  { url: FOOD_PHOTOS.biryani3, alt: "Royal dum biryani bowl", fallbackColor: "#622B14" },
  { url: FOOD_PHOTOS.dosa, alt: "Crispy golden masala dosa", fallbackColor: "#995F2F" },
  { url: FOOD_PHOTOS.southIndian, alt: "Idli vada sambar platter", fallbackColor: "#978F66" },
  { url: FOOD_PHOTOS.southIndian2, alt: "Classic South Indian breakfast", fallbackColor: "#8B4424" },
  { url: FOOD_PHOTOS.northIndian, alt: "North Indian curry and naan", fallbackColor: "#78371B" },
  { url: FOOD_PHOTOS.northIndian2, alt: "Rich spiced masala gravy", fallbackColor: "#622B14" },
  { url: FOOD_PHOTOS.northIndian3, alt: "Butter masala bowl", fallbackColor: "#995F2F" },
  { url: FOOD_PHOTOS.paneer, alt: "Creamy paneer curry", fallbackColor: "#8B4424" },
  { url: FOOD_PHOTOS.streetFood, alt: "Mumbai style pav bhaji", fallbackColor: "#622B14" },
  { url: FOOD_PHOTOS.streetFood2, alt: "Crispy samosas with chutney", fallbackColor: "#995F2F" },
  { url: FOOD_PHOTOS.streetFood3, alt: "Indian street food thali", fallbackColor: "#78371B" },
  { url: FOOD_PHOTOS.thali, alt: "Traditional Indian thali", fallbackColor: "#978F66" },
  { url: FOOD_PHOTOS.heroSpread, alt: "Curated Indian meal spread", fallbackColor: "#622B14" },
  { url: FOOD_PHOTOS.chinese, alt: "Wok-tossed Hakka noodles", fallbackColor: "#622B14" },
  { url: FOOD_PHOTOS.chinese2, alt: "Savory ramen noodle bowl", fallbackColor: "#78371B" },
  { url: FOOD_PHOTOS.chinese3, alt: "Stir-fried spicy noodles", fallbackColor: "#995F2F" },
  { url: FOOD_PHOTOS.healthy, alt: "Fresh seasonal grain bowl", fallbackColor: "#7D7652" },
  { url: FOOD_PHOTOS.healthy2, alt: "Vibrant protein salad bowl", fallbackColor: "#978F66" },
  { url: FOOD_PHOTOS.healthy3, alt: "Garden harvest meal", fallbackColor: "#645E41" },
  { url: FOOD_PHOTOS.desserts2, alt: "Artisanal chocolate cake", fallbackColor: "#622B14" },
  { url: FOOD_PHOTOS.desserts3, alt: "Layered patisserie dessert", fallbackColor: "#995F2F" },
  { url: FOOD_PHOTOS.desserts, alt: "Glazed sweet pastries", fallbackColor: "#8B4424" },
  { url: FOOD_PHOTOS.seafood2, alt: "Coastal grilled prawns", fallbackColor: "#645E41" },
  { url: FOOD_PHOTOS.seafood, alt: "Seaside dining platter", fallbackColor: "#7D7652" },
  { url: FOOD_PHOTOS.seafood3, alt: "Spiced coastal dumplings", fallbackColor: "#622B14" },
];

/**
 * Assigns a guaranteed-UNIQUE verified food photo URL to every card in a list
 * (up to all 27 verified photos), preferring each dish's own keyword/cuisine pool first
 * and falling back to unused photos from the cuisine & global verified pools.
 */
export function assignUniqueDishPhotos(
  dishes: ReadonlyArray<{ id: string; name: string; cuisine?: string }>
): Map<string, FoodPhotoMeta> {
  const usedUrls = new Set<string>();
  const assigned = new Map<string, FoodPhotoMeta>();

  dishes.forEach((dish, idx) => {
    const candidates: FoodPhotoMeta[] = [];

    // 1. Primary dish-keyword match
    candidates.push(getDishPhoto(dish.name, dish.cuisine, idx));

    // 2. Full cuisine pool
    const cuisinePool = dish.cuisine ? CUISINE_POOLS[dish.cuisine.trim().toLowerCase()] : undefined;
    if (cuisinePool) {
      for (const p of cuisinePool) candidates.push({ ...p, alt: dish.name });
    }

    // 3. Deterministic rotated global verified pool (guarantees uniqueness across up to 27 items)
    const offset = stableIndex(dish.id || idx, ALL_VERIFIED_FOOD_POOL.length);
    for (let i = 0; i < ALL_VERIFIED_FOOD_POOL.length; i++) {
      const pick = ALL_VERIFIED_FOOD_POOL[(offset + i) % ALL_VERIFIED_FOOD_POOL.length];
      candidates.push({ ...pick, alt: dish.name });
    }

    const chosen = candidates.find((c) => !usedUrls.has(c.url)) ?? candidates[0];
    usedUrls.add(chosen.url);
    assigned.set(dish.id, chosen);
  });

  return assigned;
}
