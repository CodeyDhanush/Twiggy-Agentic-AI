export interface CuisineVisual {
  emoji: string;
  gradient: string;
  accentBg: string;
  accentText: string;
  tagline: string;
}

const VISUAL_MAP: Record<string, CuisineVisual> = {
  "south indian": {
    emoji: "🥞",
    gradient: "from-amber-400 via-orange-400 to-amber-500",
    accentBg: "bg-amber-50",
    accentText: "text-amber-700",
    tagline: "Crispy dosas & warm filter comfort",
  },
  "north indian": {
    emoji: "🍲",
    gradient: "from-orange-500 via-red-500 to-amber-500",
    accentBg: "bg-orange-50",
    accentText: "text-orange-700",
    tagline: "Rich gravies & tandoori favourites",
  },
  biryani: {
    emoji: "🍛",
    gradient: "from-amber-500 via-orange-600 to-red-600",
    accentBg: "bg-amber-50",
    accentText: "text-amber-800",
    tagline: "Slow-cooked aromatic rice bowls",
  },
  chinese: {
    emoji: "🍜",
    gradient: "from-rose-500 via-orange-500 to-amber-400",
    accentBg: "bg-rose-50",
    accentText: "text-rose-700",
    tagline: "Wok-tossed noodles & bold sauces",
  },
  "street food": {
    emoji: "🌮",
    gradient: "from-yellow-400 via-orange-500 to-pink-500",
    accentBg: "bg-yellow-50",
    accentText: "text-yellow-800",
    tagline: "Tangy chaats & evening cravings",
  },
  desserts: {
    emoji: "🍰",
    gradient: "from-pink-400 via-rose-400 to-orange-300",
    accentBg: "bg-pink-50",
    accentText: "text-pink-700",
    tagline: "Sweet finishes & chilled treats",
  },
  healthy: {
    emoji: "🥗",
    gradient: "from-emerald-400 via-teal-500 to-green-500",
    accentBg: "bg-emerald-50",
    accentText: "text-emerald-700",
    tagline: "Fresh bowls & light balanced meals",
  },
  seafood: {
    emoji: "🦐",
    gradient: "from-sky-400 via-cyan-500 to-blue-500",
    accentBg: "bg-sky-50",
    accentText: "text-sky-700",
    tagline: "Coastal curries & crisp catch",
  },
};

const DEFAULT_VISUAL: CuisineVisual = {
  emoji: "🍽️",
  gradient: "from-twiggy-400 via-twiggy-500 to-orange-600",
  accentBg: "bg-twiggy-50",
  accentText: "text-twiggy-700",
  tagline: "Freshly prepared for you",
};

export function getCuisineVisual(cuisine?: string): CuisineVisual {
  if (!cuisine) return DEFAULT_VISUAL;
  const key = cuisine.trim().toLowerCase();
  return VISUAL_MAP[key] ?? DEFAULT_VISUAL;
}

export function getDishEmoji(name: string, cuisine?: string): string {
  const n = name.toLowerCase();
  if (n.includes("dosa")) return "🥞";
  if (n.includes("idli")) return "🍚";
  if (n.includes("biryani") || n.includes("rice") || n.includes("pulao")) return "🍛";
  if (n.includes("paneer") || n.includes("curry") || n.includes("dal") || n.includes("masala")) return "🍲";
  if (n.includes("noodle") || n.includes("manchurian") || n.includes("hakka")) return "🍜";
  if (n.includes("chicken") || n.includes("tikka") || n.includes("kebab")) return "🍗";
  if (n.includes("prawn") || n.includes("fish") || n.includes("shrimp")) return "🦐";
  if (n.includes("egg") || n.includes("omelette")) return "🍳";
  if (n.includes("kulfi") || n.includes("ice cream") || n.includes("sweet") || n.includes("cake") || n.includes("jamun") || n.includes("halwa")) return "🍨";
  if (n.includes("salad") || n.includes("bowl") || n.includes("soup")) return "🥗";
  if (n.includes("chaat") || n.includes("vada") || n.includes("samosa") || n.includes("puri")) return "🥟";
  if (n.includes("naan") || n.includes("roti") || n.includes("paratha")) return "🫓";
  return getCuisineVisual(cuisine).emoji;
}
