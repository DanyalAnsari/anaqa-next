import "server-only";

import { and, asc, desc, eq, gte, lte } from "drizzle-orm";
import { db } from "@/database";
import { address, coupon, orderItem, shopOrder } from "@/database/schemas";
import { getCartData } from "@/app/(store)/cart/_lib/queries";
import { serializeCheckoutConfirmation, type CheckoutConfirmationDTO } from "./dto";

export async function getCheckoutData(userId: string) {
  const [cartData, addresses] = await Promise.all([
    getCartData(userId),
    db
      .select()
      .from(address)
      .where(eq(address.userId, userId))
      .orderBy(desc(address.isDefault), asc(address.createdAt)),
  ]);

  let appliedCoupon: typeof coupon.$inferSelect | null = null;
  if (cartData.couponCode) {
    const now = new Date();
    const [found] = await db
      .select()
      .from(coupon)
      .where(
        and(
          eq(coupon.code, cartData.couponCode),
          eq(coupon.isActive, true),
          lte(coupon.validFrom, now),
          gte(coupon.validUntil, now),
        ),
      )
      .limit(1);
    appliedCoupon = found ?? null;
  }

  return { cartData, addresses, appliedCoupon };
}

export async function getOrderConfirmation(
  orderId: string,
  userId: string,
): Promise<CheckoutConfirmationDTO | null> {
  const [order] = await db
    .select()
    .from(shopOrder)
    .where(and(eq(shopOrder.id, orderId), eq(shopOrder.userId, userId)))
    .limit(1);

  if (!order) return null;

  const items = await db
    .select()
    .from(orderItem)
    .where(eq(orderItem.orderId, orderId));

  return serializeCheckoutConfirmation({
    ...order,
    items,
  });
}
