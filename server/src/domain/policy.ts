import { HIGH_VALUE_THRESHOLD_INR, type DietValue } from "../config/constants.js";
import { normalizeAllergens, normalizeDiet, normalizeVegType } from "./normalizers.js";

/**
 * Centralized Policy Engine — Single Source of Truth for ALL Safety Guardrails
 *
 * Enforced independently on the backend during:
 * - Restaurant search / menu filtering
 * - add_to_cart
 * - preview_order
 * - place_order (re-verified inside transaction!)
 */

export type PolicyViolationCode =
  | "RESTAURANT_CLOSED"
  | "DISH_UNAVAILABLE"
  | "ALLERGEN_CONFLICT"
  | "UNKNOWN_ALLERGEN_METADATA"
  | "DIET_VIOLATION"
  | "UNKNOWN_DIET_METADATA"
  | "HIGH_VALUE_CONFIRMATION_REQUIRED"
  | "RESTAURANT_MISMATCH"
  | "EMPTY_CART";

export interface PolicyViolation {
  code: PolicyViolationCode;
  severity: "BLOCK" | "CONFIRM_REQUIRED";
  message: string;
  dishId?: string;
  dishName?: string;
  details?: Record<string, unknown>;
}

export interface PolicyWarning {
  code: string;
  message: string;
  dishId?: string;
  details?: Record<string, unknown>;
}

export interface UserPolicyProfile {
  diet: DietValue | string;
  allergens: string[];
  defaultBudget: number;
}

export interface DishPolicyInput {
  id: string;
  name: string;
  vegType: "VEG" | "EGG" | "NONVEG" | "UNKNOWN" | string;
  jainFriendly: boolean;
  allergens: string[] | null | undefined;
  allergensKnown: boolean;
  isAvailable: boolean;
  price: number;
}

export interface RestaurantPolicyInput {
  id: string;
  name: string;
  isOpen: boolean;
}

export interface DishPolicyResult {
  allowed: boolean;
  allergenStatus: "SAFE" | "CONFLICT" | "UNKNOWN";
  dietOk: boolean;
  violations: PolicyViolation[];
  warnings: PolicyWarning[];
  effectiveAllergens: string[];
}

/**
 * Defense-in-depth allergen inference from authoritative dish attributes/names
 * so missing tag entries (if ever injected) never slip past allergen guards.
 */
export function inferImplicitAllergens(dish: Pick<DishPolicyInput, "name" | "vegType">): string[] {
  const implicit: string[] = [];
  const name = dish.name.toLowerCase();
  const vegType = normalizeVegType(dish.vegType);

  if (vegType === "EGG" || /\begg(s)?\b/.test(name)) {
    implicit.push("egg");
  }
  if (/\b(prawn|prawns|shrimp|crab|lobster)\b/.test(name)) {
    implicit.push("shellfish");
  }
  if (/\bpeanut(s)?\b/.test(name)) {
    implicit.push("peanut");
  }
  if (/\b(cashew|almond|walnut|pistachio|badam|kaju)\b/.test(name)) {
    implicit.push("tree_nut");
  }
  if (/\b(soy|soya|tofu|manchurian)\b/.test(name)) {
    implicit.push("soy");
  }
  return implicit;
}

export function evaluateDietPolicy(
  userDietRaw: DietValue | string,
  dish: Pick<DishPolicyInput, "id" | "name" | "vegType" | "jainFriendly">
): { ok: boolean; violation?: PolicyViolation } {
  const userDiet = normalizeDiet(userDietRaw);
  const dishVegType = normalizeVegType(dish.vegType);

  if (dishVegType === "UNKNOWN") {
    return {
      ok: false,
      violation: {
        code: "UNKNOWN_DIET_METADATA",
        severity: "BLOCK",
        dishId: dish.id,
        dishName: dish.name,
        message: `Blocked "${dish.name}": dietary classification is unknown and cannot be verified safe for your ${userDiet} profile.`,
      },
    };
  }

  if (userDiet === "JAIN") {
    if (dishVegType !== "VEG" || !dish.jainFriendly) {
      return {
        ok: false,
        violation: {
          code: "DIET_VIOLATION",
          severity: "BLOCK",
          dishId: dish.id,
          dishName: dish.name,
          message: `Blocked "${dish.name}": not Jain-friendly (veg_type=${dishVegType.toLowerCase()}, jain_friendly=${dish.jainFriendly}). Your profile requires Jain food.`,
          details: { userDiet, dishVegType, jainFriendly: dish.jainFriendly },
        },
      };
    }
    return { ok: true };
  }

  if (userDiet === "VEG") {
    if (dishVegType !== "VEG") {
      return {
        ok: false,
        violation: {
          code: "DIET_VIOLATION",
          severity: "BLOCK",
          dishId: dish.id,
          dishName: dish.name,
          message: `Blocked "${dish.name}": contains ${dishVegType.toLowerCase()} ingredients, which violates your vegetarian (veg) profile.`,
          details: { userDiet, dishVegType },
        },
      };
    }
    return { ok: true };
  }

  if (userDiet === "EGGETARIAN") {
    if (dishVegType === "NONVEG") {
      return {
        ok: false,
        violation: {
          code: "DIET_VIOLATION",
          severity: "BLOCK",
          dishId: dish.id,
          dishName: dish.name,
          message: `Blocked "${dish.name}": non-veg dish violates your eggetarian profile.`,
          details: { userDiet, dishVegType },
        },
      };
    }
    return { ok: true };
  }

  // NONVEG allows VEG, EGG, NONVEG
  return { ok: true };
}

export function evaluateAllergenPolicy(
  userAllergensRaw: string[],
  dish: Pick<DishPolicyInput, "id" | "name" | "vegType" | "allergens" | "allergensKnown">
): {
  status: "SAFE" | "CONFLICT" | "UNKNOWN";
  effectiveAllergens: string[];
  violation?: PolicyViolation;
  warning?: PolicyWarning;
} {
  const userAllergens = normalizeAllergens(userAllergensRaw);
  const metadataMissing =
    !dish.allergensKnown || dish.allergens === null || dish.allergens === undefined;

  const declaredAllergens = metadataMissing ? [] : normalizeAllergens(dish.allergens);
  const implicitAllergens = inferImplicitAllergens(dish);
  const effectiveAllergens = Array.from(
    new Set([...declaredAllergens, ...implicitAllergens])
  ).sort();

  // Check explicit/implicit conflict FIRST even if metadata flag is false
  const conflicts = userAllergens.filter((a) => effectiveAllergens.includes(a));
  if (conflicts.length > 0) {
    return {
      status: "CONFLICT",
      effectiveAllergens,
      violation: {
        code: "ALLERGEN_CONFLICT",
        severity: "BLOCK",
        dishId: dish.id,
        dishName: dish.name,
        message: `Blocked "${dish.name}": contains declared allergen(s) [${conflicts.join(", ")}] which conflict with your profile.`,
        details: { conflicts, dishAllergens: effectiveAllergens },
      },
    };
  }

  // Fail-closed rule: missing allergen metadata is NEVER assumed safe!
  if (metadataMissing) {
    if (userAllergens.length > 0) {
      return {
        status: "UNKNOWN",
        effectiveAllergens,
        violation: {
          code: "UNKNOWN_ALLERGEN_METADATA",
          severity: "BLOCK",
          dishId: dish.id,
          dishName: dish.name,
          message: `Blocked "${dish.name}": allergen metadata is unknown/missing. Because your profile lists allergen(s) [${userAllergens.join(", ")}], unknown metadata is treated as unsafe.`,
          details: { userAllergens },
        },
      };
    }

    return {
      status: "UNKNOWN",
      effectiveAllergens,
      warning: {
        code: "UNKNOWN_ALLERGEN_METADATA",
        dishId: dish.id,
        message: `Allergen metadata for "${dish.name}" is unknown/incomplete. Do not assume this dish is allergen-free.`,
      },
    };
  }

  return { status: "SAFE", effectiveAllergens };
}

export function evaluateDishAndRestaurantPolicy(params: {
  user: UserPolicyProfile;
  restaurant: RestaurantPolicyInput;
  dish: DishPolicyInput;
}): DishPolicyResult {
  const violations: PolicyViolation[] = [];
  const warnings: PolicyWarning[] = [];

  if (!params.restaurant.isOpen) {
    violations.push({
      code: "RESTAURANT_CLOSED",
      severity: "BLOCK",
      dishId: params.dish.id,
      dishName: params.dish.name,
      message: `Restaurant "${params.restaurant.name}" (${params.restaurant.id}) is currently closed and cannot accept orders.`,
    });
  }

  if (!params.dish.isAvailable) {
    violations.push({
      code: "DISH_UNAVAILABLE",
      severity: "BLOCK",
      dishId: params.dish.id,
      dishName: params.dish.name,
      message: `Dish "${params.dish.name}" (${params.dish.id}) is currently unavailable.`,
    });
  }

  const dietResult = evaluateDietPolicy(params.user.diet, params.dish);
  if (!dietResult.ok && dietResult.violation) {
    violations.push(dietResult.violation);
  }

  const allergenResult = evaluateAllergenPolicy(params.user.allergens, params.dish);
  if (allergenResult.violation) {
    violations.push(allergenResult.violation);
  }
  if (allergenResult.warning) {
    warnings.push(allergenResult.warning);
  }

  return {
    allowed: violations.length === 0,
    allergenStatus: allergenResult.status,
    dietOk: dietResult.ok,
    violations,
    warnings,
    effectiveAllergens: allergenResult.effectiveAllergens,
  };
}

export function evaluateBudgetPolicy(params: {
  total: number;
  defaultBudget: number;
  highValueConfirmed?: boolean;
}): {
  highValueRequired: boolean;
  budgetExceeded: boolean;
  violations: PolicyViolation[];
  warnings: PolicyWarning[];
} {
  const violations: PolicyViolation[] = [];
  const warnings: PolicyWarning[] = [];

  const highValueRequired = params.total > HIGH_VALUE_THRESHOLD_INR;
  const budgetExceeded = params.defaultBudget > 0 && params.total > params.defaultBudget;

  if (budgetExceeded) {
    warnings.push({
      code: "BUDGET_EXCEEDED",
      message: `Order total ₹${params.total} exceeds your default budget of ₹${params.defaultBudget}.`,
      details: { total: params.total, defaultBudget: params.defaultBudget },
    });
  }

  if (highValueRequired && !params.highValueConfirmed) {
    violations.push({
      code: "HIGH_VALUE_CONFIRMATION_REQUIRED",
      severity: "CONFIRM_REQUIRED",
      message: `Order total ₹${params.total} exceeds ₹${HIGH_VALUE_THRESHOLD_INR}. Additional explicit high-value confirmation (confirm_high_value: true) is required before placing this order.`,
      details: { total: params.total, threshold: HIGH_VALUE_THRESHOLD_INR },
    });
  }

  return { highValueRequired, budgetExceeded, violations, warnings };
}
