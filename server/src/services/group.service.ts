import crypto from "node:crypto";
import { AppError } from "../db/errors.js";
import { prisma } from "../db/prisma.js";
import { evaluateDishAndRestaurantPolicy } from "../domain/policy.js";
import type { AuthenticatedUser } from "../middleware/auth.js";

export async function createGroupCart(
  user: AuthenticatedUser,
  input: { title?: string; restaurant_id?: string }
) {
  const shareCode = crypto.randomBytes(5).toString("hex");
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const group = await prisma.groupCart.create({
    data: {
      shareCode,
      ownerId: user.id,
      title: input.title?.trim() || `${user.name}'s Group Order`,
      restaurantId: input.restaurant_id ?? null,
      expiresAt,
    },
  });
  return {
    id: group.id,
    share_code: group.shareCode,
    title: group.title,
    restaurant_id: group.restaurantId,
    expires_at: group.expiresAt.toISOString(),
  };
}

export async function getGroupCart(shareCode: string) {
  const group = await prisma.groupCart.findUnique({
    where: { shareCode },
    include: {
      owner: { select: { name: true, city: true } },
      items: {
        include: {
          dish: {
            include: { restaurant: { select: { id: true, name: true, city: true, isOpen: true } } },
          },
        },
        orderBy: { createdAt: "asc" },
      },
    },
  });
  if (!group) throw new AppError(404, "GROUP_NOT_FOUND", "Group order link not found.");
  const subtotal = group.items.reduce((s, i) => s + i.dish.price * i.quantity, 0);
  return {
    share_code: group.shareCode,
    title: group.title,
    host_name: group.owner.name,
    restaurant_id: group.restaurantId,
    is_locked: group.isLocked,
    expires_at: group.expiresAt.toISOString(),
    subtotal,
    items: group.items.map((i) => ({
      id: i.id,
      member_name: i.memberName,
      dish_id: i.dishId,
      dish_name: i.dish.name,
      restaurant_name: i.dish.restaurant.name,
      unit_price: i.dish.price,
      quantity: i.quantity,
      line_total: i.dish.price * i.quantity,
      note: i.note,
    })),
  };
}

export async function addGroupCartItem(
  shareCode: string,
  input: { member_name: string; dish_id: string; quantity: number; note?: string }
) {
  const group = await prisma.groupCart.findUnique({ where: { shareCode } });
  if (!group) throw new AppError(404, "GROUP_NOT_FOUND", "Group order link not found.");
  if (group.isLocked) throw new AppError(409, "GROUP_LOCKED", "This group order is locked.");
  if (group.expiresAt.getTime() <= Date.now()) {
    throw new AppError(410, "GROUP_EXPIRED", "This group order link has expired.");
  }

  const dish = await prisma.dish.findUnique({
    where: { id: input.dish_id.trim().toUpperCase() },
    include: { restaurant: true },
  });
  if (!dish) throw new AppError(404, "DISH_NOT_FOUND", "Dish not found.");

  // Check restaurant open & dish available for group members too
  const policy = evaluateDishAndRestaurantPolicy({
    user: { diet: "NONVEG", allergens: [], defaultBudget: 100000 },
    restaurant: dish.restaurant,
    dish,
  });
  if (!policy.allowed) {
    throw new AppError(422, policy.violations[0].code, policy.violations[0].message);
  }
  if (group.restaurantId && group.restaurantId !== dish.restaurantId) {
    throw new AppError(
      409,
      "RESTAURANT_MISMATCH",
      `Group order is set to restaurant ${group.restaurantId}.`
    );
  }

  await prisma.$transaction([
    prisma.groupCart.update({
      where: { id: group.id },
      data: { restaurantId: dish.restaurantId },
    }),
    prisma.groupCartItem.create({
      data: {
        groupId: group.id,
        memberName: input.member_name.trim().slice(0, 60),
        dishId: dish.id,
        quantity: Math.min(Math.max(1, Math.floor(input.quantity)), 20),
        note: input.note?.trim().slice(0, 120),
      },
    }),
  ]);

  return getGroupCart(shareCode);
}
