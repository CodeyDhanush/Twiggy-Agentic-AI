import {
  ALLERGEN_ALIASES,
  CITY_ALIASES,
  CITY_CENTERS,
  type DietValue,
} from "../config/constants.js";

export function normalizeCity(input?: string | null): string {
  if (!input) return "Bengaluru";
  const key = input.trim().toLowerCase();
  if (CITY_ALIASES[key]) return CITY_ALIASES[key];
  // Preserve title case for unknown cities so search honestly reports no match
  return input
    .trim()
    .split(/\s+/)
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1).toLowerCase() : ""))
    .join(" ");
}

export function getCityCenter(city: string): { lat: number; lng: number; address: string } {
  const normalized = normalizeCity(city);
  return CITY_CENTERS[normalized] ?? CITY_CENTERS.Bengaluru;
}

export function normalizeAllergen(input: string): string {
  const cleaned = input.trim().toLowerCase().replace(/-/g, "_");
  if (ALLERGEN_ALIASES[cleaned]) return ALLERGEN_ALIASES[cleaned];
  const spaced = cleaned.replace(/_/g, " ");
  if (ALLERGEN_ALIASES[spaced]) return ALLERGEN_ALIASES[spaced];
  return cleaned;
}

export function normalizeAllergens(input?: string[] | null): string[] {
  if (!input || !Array.isArray(input)) return [];
  const set = new Set<string>();
  for (const item of input) {
    if (typeof item === "string" && item.trim()) {
      set.add(normalizeAllergen(item));
    }
  }
  return Array.from(set).sort();
}

export function normalizeDiet(input?: string | null): DietValue {
  const key = (input ?? "veg").trim().toLowerCase().replace(/[^a-z]/g, "");
  switch (key) {
    case "jain":
      return "JAIN";
    case "egg":
    case "eggetarian":
    case "ovo":
      return "EGGETARIAN";
    case "nonveg":
    case "nonvegetarian":
    case "meat":
      return "NONVEG";
    case "veg":
    case "vegetarian":
    default:
      return "VEG";
  }
}

export function normalizeVegType(input?: string | null): "VEG" | "EGG" | "NONVEG" | "UNKNOWN" {
  const key = (input ?? "").trim().toLowerCase().replace(/[^a-z]/g, "");
  switch (key) {
    case "veg":
    case "vegetarian":
      return "VEG";
    case "egg":
    case "eggetarian":
      return "EGG";
    case "nonveg":
    case "nonvegetarian":
      return "NONVEG";
    default:
      return "UNKNOWN";
  }
}

export function dietToApiLabel(diet: DietValue): "veg" | "jain" | "eggetarian" | "nonveg" {
  switch (diet) {
    case "JAIN":
      return "jain";
    case "EGGETARIAN":
      return "eggetarian";
    case "NONVEG":
      return "nonveg";
    case "VEG":
    default:
      return "veg";
  }
}

export function vegTypeToApiLabel(
  vegType: "VEG" | "EGG" | "NONVEG" | "UNKNOWN"
): "veg" | "egg" | "nonveg" | "unknown" {
  return vegType.toLowerCase() as "veg" | "egg" | "nonveg" | "unknown";
}
