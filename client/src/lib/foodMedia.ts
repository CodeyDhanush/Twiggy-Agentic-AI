export interface FoodPhotoMeta {
  url: string;
  alt: string;
  fallbackColor: string;
}

/**
 * Every URL below has been verified HTTP 200 AND visually checked against a contact sheet.
 */
export const FOOD_PHOTOS = {
  // Biryani (5 distinct verified biryani photos)
  biryani:
    "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=900&q=80",
  biryani2:
    "https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=900&q=80",
  biryani3:
    "https://images.unsplash.com/photo-1642821373181-696a54913e93?auto=format&fit=crop&w=900&q=80",
  biryani4:
    "https://images.unsplash.com/photo-1599043513900-ed6fe01d3833?auto=format&fit=crop&w=900&q=80",
  biryani5:
    "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=900&q=80",

  // South Indian (verified dosa, idli/vada platter, idli on banana leaf)
  dosa:
    "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=900&q=80",
  southIndian:
    "https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=900&q=80",
  southIndian2:
    "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=900&q=80",

  // North Indian / Curries / Paneer / Tandoor / Thali
  heroSpread:
    "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1400&q=80",
  thali:
    "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=1200&q=80",
  northIndian:
    "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=900&q=80",
  northIndian2:
    "https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?auto=format&fit=crop&w=900&q=80",
  northIndian3:
    "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=900&q=80",
  curryKadai:
    "https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=900&q=80",
  paneer:
    "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=900&q=80",
  tikka:
    "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=900&q=80",
  roll:
    "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=900&q=80",

  // Indo-Chinese (verified noodles, fried rice, manchurian/chilli)
  chinese:
    "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=900&q=80",
  chinese2:
    "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=900&q=80",
  chinese3:
    "https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&w=900&q=80",
  friedRice:
    "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=900&q=80",
  manchurian:
    "https://images.unsplash.com/photo-1525755662778-989d0524087e?auto=format&fit=crop&w=900&q=80",

  // Street Food / Chaat / Pav Bhaji / Breads Thali
  streetFood:
    "https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=900&q=80",
  streetFood2:
    "https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?auto=format&fit=crop&w=900&q=80",
  streetFood3:
    "https://images.unsplash.com/photo-1567337710282-00832b415979?auto=format&fit=crop&w=900&q=80",
  bhajiPav:
    "https://images.unsplash.com/photo-1626132647523-66f5bf380027?auto=format&fit=crop&w=900&q=80",

  // Desserts (brownie, cake, gulab jamun, pastries, cupcakes)
  brownie:
    "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=900&q=80",
  gulabJamun:
    "https://images.unsplash.com/photo-1666190092159-3171cf0fbb12?auto=format&fit=crop&w=900&q=80",
  desserts:
    "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=900&q=80",
  desserts2:
    "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=80",
  desserts3:
    "https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&w=900&q=80",

  // Healthy / Salads / Bowls
  healthy:
    "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=80",
  healthy2:
    "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80",
  healthy3:
    "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=900&q=80",

  // Seafood (verified fish & prawns only)
  fish1:
    "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=900&q=80",
  fish2:
    "https://images.unsplash.com/photo-1580476262798-bddd9f4b7369?auto=format&fit=crop&w=900&q=80",
  prawns:
    "https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?auto=format&fit=crop&w=900&q=80",
};

const DISH_POOLS = {
  biryani: [
    { url: FOOD_PHOTOS.biryani, alt: "Aromatic Indian biryani", fallbackColor: "#995F2F" },
    { url: FOOD_PHOTOS.biryani2, alt: "Hyderabadi spiced biryani", fallbackColor: "#78371B" },
    { url: FOOD_PHOTOS.biryani3, alt: "Clay-pot dum biryani", fallbackColor: "#622B14" },
    { url: FOOD_PHOTOS.biryani4, alt: "Spiced biryani plate", fallbackColor: "#8B4424" },
    { url: FOOD_PHOTOS.biryani5, alt: "Royal biryani platter", fallbackColor: "#622B14" },
  ],
  rice: [
    { url: FOOD_PHOTOS.friedRice, alt: "Seasoned Indian rice", fallbackColor: "#995F2F" },
    { url: FOOD_PHOTOS.biryani2, alt: "Flavored rice platter", fallbackColor: "#78371B" },
    { url: FOOD_PHOTOS.biryani4, alt: "Aromatic rice bowl", fallbackColor: "#8B4424" },
    { url: FOOD_PHOTOS.northIndian2, alt: "Rice with masala", fallbackColor: "#978F66" },
  ],
  friedRice: [
    { url: FOOD_PHOTOS.friedRice, alt: "Wok-tossed fried rice", fallbackColor: "#78371B" },
    { url: FOOD_PHOTOS.manchurian, alt: "Indo-Chinese stir fry with rice", fallbackColor: "#622B14" },
    { url: FOOD_PHOTOS.chinese, alt: "Wok-tossed Chinese dish", fallbackColor: "#995F2F" },
  ],
  noodles: [
    { url: FOOD_PHOTOS.chinese, alt: "Wok-tossed Hakka noodles", fallbackColor: "#622B14" },
    { url: FOOD_PHOTOS.chinese2, alt: "Savory noodle bowl", fallbackColor: "#78371B" },
    { url: FOOD_PHOTOS.chinese3, alt: "Spicy stir-fried noodles", fallbackColor: "#995F2F" },
  ],
  indoChinese: [
    { url: FOOD_PHOTOS.manchurian, alt: "Indo-Chinese saucy bites", fallbackColor: "#622B14" },
    { url: FOOD_PHOTOS.friedRice, alt: "Fried rice & Chinese main", fallbackColor: "#78371B" },
    { url: FOOD_PHOTOS.chinese, alt: "Wok-tossed Chinese specialty", fallbackColor: "#995F2F" },
  ],
  dosa: [
    { url: FOOD_PHOTOS.dosa, alt: "Crispy golden masala dosa", fallbackColor: "#995F2F" },
    { url: FOOD_PHOTOS.southIndian, alt: "South Indian breakfast platter", fallbackColor: "#978F66" },
    { url: FOOD_PHOTOS.southIndian2, alt: "Idli with chutney on banana leaf", fallbackColor: "#8B4424" },
  ],
  idliVada: [
    { url: FOOD_PHOTOS.southIndian2, alt: "Steamed idli on banana leaf", fallbackColor: "#978F66" },
    { url: FOOD_PHOTOS.southIndian, alt: "Idli vada sambar platter", fallbackColor: "#8B4424" },
    { url: FOOD_PHOTOS.dosa, alt: "South Indian dosa breakfast", fallbackColor: "#995F2F" },
  ],
  paneerCurry: [
    { url: FOOD_PHOTOS.paneer, alt: "Creamy paneer curry", fallbackColor: "#995F2F" },
    { url: FOOD_PHOTOS.northIndian, alt: "North Indian curry with naan", fallbackColor: "#78371B" },
    { url: FOOD_PHOTOS.curryKadai, alt: "Rich kadai masala gravy", fallbackColor: "#622B14" },
    { url: FOOD_PHOTOS.northIndian3, alt: "Spiced butter masala", fallbackColor: "#8B4424" },
    { url: FOOD_PHOTOS.northIndian2, alt: "Curry served with rice", fallbackColor: "#995F2F" },
  ],
  northCurry: [
    { url: FOOD_PHOTOS.northIndian3, alt: "Rich butter masala curry", fallbackColor: "#622B14" },
    { url: FOOD_PHOTOS.northIndian, alt: "Curry with garlic naan", fallbackColor: "#78371B" },
    { url: FOOD_PHOTOS.curryKadai, alt: "Spiced Indian masala gravy", fallbackColor: "#995F2F" },
    { url: FOOD_PHOTOS.paneer, alt: "Creamy Indian gravy", fallbackColor: "#8B4424" },
    { url: FOOD_PHOTOS.tikka, alt: "Tandoor roasted tikka", fallbackColor: "#622B14" },
    { url: FOOD_PHOTOS.northIndian2, alt: "Masala curry with rice", fallbackColor: "#78371B" },
  ],
  rolls: [
    { url: FOOD_PHOTOS.roll, alt: "Freshly rolled kathi wrap", fallbackColor: "#995F2F" },
    { url: FOOD_PHOTOS.tikka, alt: "Grilled tikka filling", fallbackColor: "#622B14" },
  ],
  thaliBreads: [
    { url: FOOD_PHOTOS.thali, alt: "Traditional Indian thali", fallbackColor: "#978F66" },
    { url: FOOD_PHOTOS.streetFood3, alt: "North Indian puri thali", fallbackColor: "#78371B" },
    { url: FOOD_PHOTOS.northIndian, alt: "Indian flatbread & curry", fallbackColor: "#622B14" },
    { url: FOOD_PHOTOS.heroSpread, alt: "Curated Indian meal spread", fallbackColor: "#995F2F" },
  ],
  pavStreet: [
    { url: FOOD_PHOTOS.streetFood, alt: "Mumbai style pav bhaji", fallbackColor: "#622B14" },
    { url: FOOD_PHOTOS.bhajiPav, alt: "Spicy bhaji & toasted pav", fallbackColor: "#995F2F" },
    { url: FOOD_PHOTOS.streetFood2, alt: "Crispy samosas with chutney", fallbackColor: "#78371B" },
    { url: FOOD_PHOTOS.streetFood3, alt: "Classic Indian street food plate", fallbackColor: "#8B4424" },
  ],
  chaat: [
    { url: FOOD_PHOTOS.streetFood2, alt: "Crispy Indian chaat snacks", fallbackColor: "#995F2F" },
    { url: FOOD_PHOTOS.bhajiPav, alt: "Street-style savory snack", fallbackColor: "#78371B" },
    { url: FOOD_PHOTOS.streetFood, alt: "Spiced Indian street food", fallbackColor: "#622B14" },
  ],
  fish: [
    { url: FOOD_PHOTOS.fish1, alt: "Pan-seared spiced fish fry", fallbackColor: "#645E41" },
    { url: FOOD_PHOTOS.fish2, alt: "Crispy grilled fish fillet", fallbackColor: "#7D7652" },
    { url: FOOD_PHOTOS.prawns, alt: "Coastal seafood specialty", fallbackColor: "#622B14" },
  ],
  prawnsCrab: [
    { url: FOOD_PHOTOS.prawns, alt: "Coastal spiced prawns", fallbackColor: "#622B14" },
    { url: FOOD_PHOTOS.fish1, alt: "Coastal seafood dish", fallbackColor: "#645E41" },
    { url: FOOD_PHOTOS.fish2, alt: "Grilled coastal catch", fallbackColor: "#7D7652" },
  ],
  chocolateDessert: [
    { url: FOOD_PHOTOS.brownie, alt: "Warm chocolate brownie", fallbackColor: "#622B14" },
    { url: FOOD_PHOTOS.desserts2, alt: "Rich chocolate cake", fallbackColor: "#3D241B" },
  ],
  indianDessert: [
    { url: FOOD_PHOTOS.gulabJamun, alt: "Golden Indian sweet dessert", fallbackColor: "#995F2F" },
    { url: FOOD_PHOTOS.desserts3, alt: "Creamy layered dessert", fallbackColor: "#8B4424" },
    { url: FOOD_PHOTOS.desserts, alt: "Sweet glazed treats", fallbackColor: "#78371B" },
  ],
  healthy: [
    { url: FOOD_PHOTOS.healthy, alt: "Fresh seasonal salad bowl", fallbackColor: "#7D7652" },
    { url: FOOD_PHOTOS.healthy2, alt: "Protein-rich healthy bowl", fallbackColor: "#978F66" },
    { url: FOOD_PHOTOS.healthy3, alt: "Vibrant garden harvest salad", fallbackColor: "#645E41" },
  ],
  grilledBowl: [
    { url: FOOD_PHOTOS.healthy2, alt: "Grilled chicken protein bowl", fallbackColor: "#7D7652" },
    { url: FOOD_PHOTOS.tikka, alt: "Char-grilled chicken skewers", fallbackColor: "#622B14" },
    { url: FOOD_PHOTOS.healthy, alt: "Fresh balanced meal bowl", fallbackColor: "#978F66" },
  ],
};

const CUISINE_POOLS: Record<string, FoodPhotoMeta[]> = {
  biryani: DISH_POOLS.biryani,
  "south indian": DISH_POOLS.dosa,
  "north indian": DISH_POOLS.northCurry,
  chinese: [...DISH_POOLS.noodles, ...DISH_POOLS.indoChinese],
  healthy: DISH_POOLS.healthy,
  desserts: [...DISH_POOLS.indianDessert, ...DISH_POOLS.chocolateDessert],
  seafood: [...DISH_POOLS.prawnsCrab, ...DISH_POOLS.fish],
  "street food": DISH_POOLS.pavStreet,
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

/**
 * Returns the strictly RELEVANT verified photo pool for a given dish name (and cuisine fallback).
 * Never mixes unrelated categories (e.g. biryani NEVER falls back to cake or seafood!).
 */
function getRelevantPool(name: string, cuisine?: string): FoodPhotoMeta[] {
  const n = name.toLowerCase();

  // Specific dish rules ordered from most specific to general:
  if (n.includes("biryani") || n.includes("pulao")) return DISH_POOLS.biryani;
  if (n.includes("fried rice") || n.includes("schezwan")) return DISH_POOLS.friedRice;
  if (n.includes("noodle") || n.includes("hakka")) return DISH_POOLS.noodles;
  if (n.includes("manchurian") || n.includes("kung pao") || n.includes("chilli paneer")) {
    return DISH_POOLS.indoChinese;
  }
  if (n.includes("dosa")) return DISH_POOLS.dosa;
  if (n.includes("idli") || n.includes("vada upma") || n.includes("medu vada") || n.includes("upma") || n.includes("pongal")) {
    return DISH_POOLS.idliVada;
  }
  if (n.includes("kathi") || n.includes("roll") || n.includes("wrap")) return DISH_POOLS.rolls;
  if (n.includes("grilled chicken")) return DISH_POOLS.grilledBowl;
  if (n.includes("salad") || n.includes("quinoa")) return DISH_POOLS.healthy;
  if (n.includes("khichdi") || n.includes("jeera rice") || n.includes("lemon rice")) return DISH_POOLS.rice;
  if (n.includes("fish")) return DISH_POOLS.fish;
  if (n.includes("prawn") || n.includes("crab") || n.includes("shrimp")) return DISH_POOLS.prawnsCrab;
  if (n.includes("brownie") || n.includes("chocolate")) return DISH_POOLS.chocolateDessert;
  if (
    n.includes("gulab") ||
    n.includes("rasmalai") ||
    n.includes("custard") ||
    n.includes("chikki") ||
    n.includes("kulfi") ||
    n.includes("halwa") ||
    n.includes("sweet")
  ) {
    return DISH_POOLS.indianDessert;
  }
  if (n.includes("pav bhaji") || n.includes("vada pav") || n.includes("dabeli")) {
    return DISH_POOLS.pavStreet;
  }
  if (n.includes("chaat") || n.includes("pani puri") || n.includes("bhel") || n.includes("samosa") || n.includes("tikki")) {
    return DISH_POOLS.chaat;
  }
  if (n.includes("thali") || n.includes("paratha") || n.includes("chole bhature") || n.includes("bhature")) {
    return DISH_POOLS.thaliBreads;
  }
  if (n.includes("paneer") || n.includes("palak") || n.includes("kadai")) return DISH_POOLS.paneerCurry;
  if (
    n.includes("dal") ||
    n.includes("butter chicken") ||
    n.includes("chettinad") ||
    n.includes("rogan josh") ||
    n.includes("curry") ||
    n.includes("masala")
  ) {
    return DISH_POOLS.northCurry;
  }

  // Fallback strictly to cuisine pool (if known), else Indian meal thali pool.
  if (cuisine) {
    const cPool = CUISINE_POOLS[cuisine.trim().toLowerCase()];
    if (cPool && cPool.length > 0) return cPool;
  }
  return DISH_POOLS.thaliBreads;
}

export function getCuisinePhoto(cuisine?: string, seed?: string | number): FoodPhotoMeta {
  if (!cuisine) {
    return DISH_POOLS.thaliBreads[0];
  }
  const pool = CUISINE_POOLS[cuisine.trim().toLowerCase()] ?? DISH_POOLS.thaliBreads;
  return pool[stableIndex(seed, pool.length)];
}

export function getDishPhoto(name: string, cuisine?: string, seed?: string | number): FoodPhotoMeta {
  const pool = getRelevantPool(name, cuisine);
  const picked = pool[stableIndex(seed ?? name, pool.length)];
  return { ...picked, alt: name };
}

/**
 * Assigns UNIQUE images within each dish's own RELEVANT photo pool.
 * Never borrows an unrelated photo (e.g., chocolate cake for biryani or prawns for dosa)!
 * If a message has more dishes of the same category than photos in that category's pool,
 * it cleanly cycles within that RELEVANT pool using least-recently-used count.
 */
export function assignUniqueDishPhotos(
  dishes: ReadonlyArray<{ id: string; name: string; cuisine?: string }>
): Map<string, FoodPhotoMeta> {
  const usageCount = new Map<string, number>();
  const assigned = new Map<string, FoodPhotoMeta>();

  dishes.forEach((dish, idx) => {
    const pool = getRelevantPool(dish.name, dish.cuisine);
    const startOffset = stableIndex(dish.id || idx, pool.length);

    // Pick the photo inside this dish's RELEVANT pool with the lowest usage count so far.
    let best = pool[startOffset];
    let bestCount = usageCount.get(best.url) ?? 0;

    for (let i = 1; i < pool.length; i++) {
      const candidate = pool[(startOffset + i) % pool.length];
      const count = usageCount.get(candidate.url) ?? 0;
      if (count < bestCount) {
        best = candidate;
        bestCount = count;
      }
      if (bestCount === 0) break;
    }

    usageCount.set(best.url, bestCount + 1);
    assigned.set(dish.id, { ...best, alt: dish.name });
  });

  return assigned;
}
