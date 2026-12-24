import { HIGH_VALUE_THRESHOLD_INR } from "../config/constants.js";
import { AppError } from "../db/errors.js";
import { prisma } from "../db/prisma.js";
import { calculateDeliveryEta } from "../domain/eta.js";
import { vegTypeToApiLabel } from "../domain/normalizers.js";
import {
  evaluateBudgetPolicy,
  evaluateDishAndRestaurantPolicy,
} from "../domain/policy.js";
import { calculateOrderPricing } from "../domain/pricing.js";
import type { AuthenticatedUser } from "../middleware/auth.js";

export interface AddToCartInput {
  dish_id: string;
  quantity?: number;
  action?: "add" | "set" | "remove";
  replace_cart?: boolean;
}

export async function viewCart(user: AuthenticatedUser) {
  const cart = await prisma.cart.findUnique({
    where: { userId: user.id },
    include: {
      restaurant: true,
      items: {
        include: { dish: true },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!cart || cart.items.length === 0) {
    return {
      cart_id: cart?.id ?? null,
      version: cart?.version ?? 1,
      restaurant: null,
      items: [],
      item_count: 0,
      subtotal: 0,
      delivery_fee: 0,
      taxes: 0,
      total: 0,
      distance_km: 0,
      estimated_eta_minutes: 0,
      budget_exceeded: false,
      high_value_confirmation_required: false,
      warnings: [],
    };
  }

  const restaurant = cart.restaurant!;
  const maxPrep = Math.max(...cart.items.map((i) => i.dish.prepMinutes), 10);
  const eta = calculateDeliveryEta({
    restaurantLat: restaurant.lat,
    restaurantLng: restaurant.lng,
    userLat: user.lat,
    userLng: user.lng,
    prepMinutes: maxPrep,
  });

  // ALWAYS calculate prices from authoritative Dish.price (never stale unitPrice!)
  const pricing = calculateOrderPricing(
    cart.items.map((i) => ({ unitPrice: i.dish.price, quantity: i.quantity })),
    eta.distanceKm
  );

  const budgetCheck = evaluateBudgetPolicy({
    total: pricing.total,
    defaultBudget: user.defaultBudget,
  });

  const warnings: string[] = budgetCheck.warnings.map((w) => w.message);
  if (budgetCheck.highValueRequired) {
    warnings.push(
      `Order total ₹${pricing.total} exceeds ₹${HIGH_VALUE_THRESHOLD_INR}. Additional explicit confirmation will be required.`
    );
  }

  const items = cart.items.map((i) => {
    const policy = evaluateDishAndRestaurantPolicy({
      user,
      restaurant,
      dish: i.dish,
    });
    for (const v of policy.violations) warnings.push(v.message);
    for (const w of policy.warnings) warnings.push(w.message);

    return {
      dish_id: i.dishId,
      name: i.dish.name,
      veg_type: vegTypeToApiLabel(i.dish.vegType),
      jain_friendly: i.dish.jainFriendly,
      spice_level: i.dish.spiceLevel,
      allergens: policy.effectiveAllergens,
      allergen_status: policy.allergenStatus,
      is_available: i.dish.isAvailable,
      quantity: i.quantity,
      unit_price: i.dish.price, // authoritative DB price
      line_total: i.dish.price * i.quantity,
      prep_minutes: i.dish.prepMinutes,
      policy_ok: policy.allowed,
    };
  });

  return {
    cart_id: cart.id,
    version: cart.version,
    restaurant: {
      id: restaurant.id,
      name: restaurant.name,
      city: restaurant.city,
      cuisine: restaurant.cuisine,
      is_open: restaurant.isOpen,
      rating: restaurant.rating,
    },
    items,
    item_count: items.reduce((s, i) => s + i.quantity, 0),
    subtotal: pricing.subtotal,
    delivery_fee: pricing.deliveryFee,
    taxes: pricing.taxes,
    total: pricing.total,
    free_delivery_applied: pricing.freeDeliveryApplied,
    distance_km: eta.distanceKm,
    travel_minutes: eta.travelMinutes,
    estimated_eta_minutes: eta.etaMinutes,
    default_budget: user.defaultBudget,
    budget_exceeded: budgetCheck.budgetExceeded,
    high_value_confirmation_required: budgetCheck.highValueRequired,
    warnings: Array.from(new Set(warnings)),
  };
}

export async function addToCart(user: AuthenticatedUser, input: AddToCartInput) {
  const dishId = input.dish_id.trim().toUpperCase();
  const action = input.action ?? "add";
  const quantity = input.quantity ?? 1;

  if (action !== "remove" && (!Number.isInteger(quantity) || quantity < 1 || quantity > 50)) {
    throw new AppError(400, "INVALID_QUANTITY", "Quantity must be an integer between 1 and 50.");
  }

  // Handle removal without blocking on restaurant/policy status so users can clear unsafe items
  if (action === "remove") {
    const cart = await prisma.cart.findUnique({ where: { userId: user.id } });
    if (!cart) return viewCart(user);

    await prisma.$transaction(async (tx) => {
      await tx.cartItem.deleteMany({
        where: { cartId: cart.id, dishId },
      });
      const remaining = await tx.cartItem.count({ where: { cartId: cart.id } });
      await tx.cart.update({
        where: { id: cart.id },
        data: {
          version: { increment: 1 },
          ...(remaining === 0 ? { restaurantId: null } : {}),
        },
      });
    });

    return viewCart(user);
  }

  const dish = await prisma.dish.findUnique({
    where: { id: dishId },
    include: { restaurant: true },
  });

  if (!dish) {
    throw new AppError(404, "DISH_NOT_FOUND", `Dish "${dishId}" was not found.`);
  }

  // CENTRALIZED POLICY ENGINE CHECK (closed rest, unavailable dish, diet, allergen, unknown metadata)
  const policy = evaluateDishAndRestaurantPolicy({
    user,
    restaurant: dish.restaurant,
    dish,
  });

  if (!policy.allowed) {
    const primary = policy.violations[0];
    throw new AppError(422, primary.code, primary.message, {
      violations: policy.violations,
      dish_id: dish.id,
      dish_name: dish.name,
      restaurant_id: dish.restaurant.id,
    });
  }

  await prisma.$transaction(async (tx) => {
    let cart = await tx.cart.findUnique({
      where: { userId: user.id },
      include: { items: true },
    });

    if (!cart) {
      cart = await tx.cart.create({
        data: {
          userId: user.id,
          restaurantId: dish.restaurantId,
          version: 1,
        },
        include: { items: true },
      });
    }

    if (cart.restaurantId && cart.restaurantId !== dish.restaurantId && cart.items.length > 0) {
      if (!input.replace_cart) {
        throw new AppError(
          409,
          "RESTAURANT_MISMATCH",
          `Your cart already contains items from restaurant ${cart.restaurantId}. Pass replace_cart: true to switch to ${dish.restaurant.name} (${dish.restaurantId}).`
        );
      }
      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
    }

    const existing = await tx.cartItem.findUnique({
      where: { cartId_dishId: { cartId: cart.id, dishId: dish.id } },
    });

    if (existing) {
      const nextQty = action === "set" ? quantity : existing.quantity + quantity;
      if (nextQty > 50) {
        throw new AppError(400, "INVALID_QUANTITY", "Maximum quantity per dish is 50.");
      }
      await tx.cartItem.update({
        where: { id: existing.id },
        data: { quantity: nextQty, unitPrice: dish.price },
      });
    } else {
      await tx.cartItem.create({
        data: {
          cartId: cart.id,
          dishId: dish.id,
          quantity,
          unitPrice: dish.price,
        },
      });
    }

    await tx.cart.update({
      where: { id: cart.id },
      data: {
        restaurantId: dish.restaurantId,
        version: { increment: 1 },
      },
    });
  });

  return viewCart(user);
}

export async function clearCart(user: AuthenticatedUser) {
  const cart = await prisma.cart.findUnique({ where: { userId: user.id } });
  if (!cart) return viewCart(user);

  await prisma.$transaction([
    prisma.cartItem.deleteMany({ where: { cartId: cart.id } }),
    prisma.cart.update({
      where: { id: cart.id },
      data: { restaurantId: null, version: { increment: 1 } },
    }),
  ]);

  return viewCart(user);
}
