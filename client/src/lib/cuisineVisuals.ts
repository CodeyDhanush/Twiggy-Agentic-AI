export interface CuisineMedia {
  image: string;
  alt: string;
  bgFallback: string;
}

export const PHOTOS = {
  hero: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1200&q=80",
  thali: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=1000&q=80",
  biryani: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80",
  southIndian: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=800&q=80",
  dosa: "https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=800&q=80",
  northIndian: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=800&q=80",
  paneer: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=800&q=80",
  chinese: "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=800&q=80",
  streetFood: "https://images.unsplash.com/photo-1601050690597-df0568f79050?auto=format&fit=crop&w=800&q=80",
  desserts: "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=800&q=80",
  healthy: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80",
  seafood: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=800&q=80",
};

const CUISINE_MEDIA: Record<string, CuisineMedia> = {
  "south indian": { image: PHOTOS.southIndian, alt: "South Indian dosa and chutney", bgFallback: "#D9C3A3" },
  "north indian": { image: PHOTOS.northIndian, alt: "North Indian curry and naan", bgFallback: "#C7825A" },
  biryani: { image: PHOTOS.biryani, alt: "Fragrant Indian biryani", bgFallback: "#B57A4A" },
  chinese: { image: PHOTOS.chinese, alt: "Wok-tossed noodles", bgFallback: "#B86B5E" },
  "street food": { image: PHOTOS.streetFood, alt: "Crispy Indian street snacks", bgFallback: "#C99F61" },
  desserts: { image: PHOTOS.desserts, alt: "Fresh desserts", bgFallback: "#C9A5A0" },
  healthy: { image: PHOTOS.healthy, alt: "Fresh salad bowl", bgFallback: "#8FA88B" },
  seafood: { image: PHOTOS.seafood, alt: "Coastal seafood platter", bgFallback: "#6E8E9E" },
};

export function getCuisinePhoto(cuisine?: string): CuisineMedia {
  if (!cuisine) return { image: PHOTOS.thali, alt: "Indian meal", bgFallback: "#C7B8A5" };
  return CUISINE_MEDIA[cuisine.trim().toLowerCase()] ?? { image: PHOTOS.thali, alt: cuisine, bgFallback: "#C7B8A5" };
}

export function getDishPhoto(name: string, cuisine?: string): string {
  const n = name.toLowerCase();
  if (n.includes("dosa")) return PHOTOS.dosa;
  if (n.includes("idli") || n.includes("vada") || n.includes("upma")) return PHOTOS.southIndian;
  if (n.includes("biryani") || n.includes("pulao")) return PHOTOS.biryani;
  if (n.includes("paneer")) return PHOTOS.paneer;
  if (n.includes("noodle") || n.includes("hakka") || n.includes("manchurian") || n.includes("fried rice")) return PHOTOS.chinese;
  if (n.includes("salad") || n.includes("bowl") || n.includes("soup")) return PHOTOS.healthy;
  if (n.includes("prawn") || n.includes("fish") || n.includes("shrimp") || n.includes("crab")) return PHOTOS.seafood;
  if (n.includes("kulfi") || n.includes("cake") || n.includes("jamun") || n.includes("halwa") || n.includes("ice cream") || n.includes("sweet")) return PHOTOS.desserts;
  if (n.includes("chaat") || n.includes("samosa") || n.includes("puri")) return PHOTOS.streetFood;
  if (n.includes("dal") || n.includes("curry") || n.includes("masala") || n.includes("thali")) return PHOTOS.northIndian;
  return getCuisinePhoto(cuisine).image;
}
