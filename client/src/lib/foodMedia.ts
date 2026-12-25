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
  southIndian:
    "https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=900&q=80",
  dosa:
    "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=900&q=80",
  northIndian:
    "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=900&q=80",
  paneer:
    "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=900&q=80",
  chinese:
    "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=900&q=80",
  streetFood:
    "https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=900&q=80",
  desserts:
    "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=900&q=80",
  healthy:
    "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=80",
  seafood:
    "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=900&q=80",
};

const CUISINE_MAP: Record<string, FoodPhotoMeta> = {
  biryani: { url: FOOD_PHOTOS.biryani, alt: "Aromatic Indian biryani", fallbackColor: "#D8C6B2" },
  "south indian": { url: FOOD_PHOTOS.southIndian, alt: "South Indian breakfast platter", fallbackColor: "#E0D3BF" },
  "north indian": { url: FOOD_PHOTOS.northIndian, alt: "North Indian curry & bread", fallbackColor: "#DBBEAA" },
  chinese: { url: FOOD_PHOTOS.chinese, alt: "Wok-tossed noodles & stir fry", fallbackColor: "#DEC6BA" },
  healthy: { url: FOOD_PHOTOS.healthy, alt: "Fresh seasonal bowl", fallbackColor: "#CDD9C9" },
  desserts: { url: FOOD_PHOTOS.desserts, alt: "Handcrafted desserts", fallbackColor: "#E6D2D0" },
  seafood: { url: FOOD_PHOTOS.seafood, alt: "Coastal seafood dish", fallbackColor: "#C7D6DC" },
  "street food": { url: FOOD_PHOTOS.streetFood, alt: "Classic Indian street food", fallbackColor: "#E3D2B5" },
};

export function getCuisinePhoto(cuisine?: string): FoodPhotoMeta {
  if (!cuisine) {
    return { url: FOOD_PHOTOS.thali, alt: "Fresh Indian meal", fallbackColor: "#DCE2D8" };
  }
  return (
    CUISINE_MAP[cuisine.trim().toLowerCase()] ?? {
      url: FOOD_PHOTOS.thali,
      alt: cuisine,
      fallbackColor: "#DCE2D8",
    }
  );
}

export function getDishPhoto(name: string, cuisine?: string): FoodPhotoMeta {
  const n = name.toLowerCase();
  if (n.includes("dosa")) return { url: FOOD_PHOTOS.dosa, alt: name, fallbackColor: "#E0D3BF" };
  if (n.includes("idli") || n.includes("vada") || n.includes("upma") || n.includes("pongal")) {
    return { url: FOOD_PHOTOS.southIndian, alt: name, fallbackColor: "#E0D3BF" };
  }
  if (n.includes("biryani") || n.includes("pulao") || n.includes("rice")) {
    return { url: FOOD_PHOTOS.biryani, alt: name, fallbackColor: "#D8C6B2" };
  }
  if (n.includes("paneer") || n.includes("palak") || n.includes("kadai")) {
    return { url: FOOD_PHOTOS.paneer, alt: name, fallbackColor: "#DEC0A8" };
  }
  if (n.includes("noodle") || n.includes("hakka") || n.includes("manchurian") || n.includes("chilli")) {
    return { url: FOOD_PHOTOS.chinese, alt: name, fallbackColor: "#DEC6BA" };
  }
  if (n.includes("salad") || n.includes("bowl") || n.includes("soup") || n.includes("wrap")) {
    return { url: FOOD_PHOTOS.healthy, alt: name, fallbackColor: "#CDD9C9" };
  }
  if (n.includes("prawn") || n.includes("fish") || n.includes("shrimp") || n.includes("crab")) {
    return { url: FOOD_PHOTOS.seafood, alt: name, fallbackColor: "#C7D6DC" };
  }
  if (n.includes("kulfi") || n.includes("cake") || n.includes("jamun") || n.includes("halwa") || n.includes("sweet") || n.includes("brownie") || n.includes("ice cream")) {
    return { url: FOOD_PHOTOS.desserts, alt: name, fallbackColor: "#E6D2D0" };
  }
  if (n.includes("chaat") || n.includes("samosa") || n.includes("puri") || n.includes("tikki")) {
    return { url: FOOD_PHOTOS.streetFood, alt: name, fallbackColor: "#E3D2B5" };
  }
  if (n.includes("dal") || n.includes("curry") || n.includes("masala") || n.includes("chicken") || n.includes("thali")) {
    return { url: FOOD_PHOTOS.northIndian, alt: name, fallbackColor: "#DBBEAA" };
  }
  return getCuisinePhoto(cuisine);
}
