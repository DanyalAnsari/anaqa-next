import "server-only";
import { and, eq, gte, lte } from "drizzle-orm";
import type { db } from "@/database";
import {
  coupon,
  couponUsage,
  shopOrder,
  type Coupon,
} from "@/database/schemas";
import { ValidationError } from "@/lib/errors";
import type { Transaction } from "@/lib/orders/cancel";
import { unpaidCardOrders } from "@/lib/orders/unpaid";

interface CouponCheck {
  code: string;
  userId: string;
  /** Lock the coupon row; only inside a transaction. */
  lock?: boolean;
}

/** Finds a coupon the customer may use now, or throws a ValidationError. */
export async function getUsableCoupon(
  client: typeof db | Transaction,
  { code, userId, lock = false }: CouponCheck,
): Promise<Coupon> {
  const now = new Date();
  const query = client
    .select()
    .from(coupon)
    .where(
      and(
        eq(coupon.code, code),
        eq(coupon.isActive, true),
        lte(coupon.validFrom, now),
        gte(coupon.validUntil, now),
      ),
    )
    .limit(1);
  const [found] = await (lock ? query.for("update") : query);

  if (!found) {
    throw new ValidationError(`Coupon "${code}" is invalid or has expired`);
  }

  const usages = await client
    .select({ id: couponUsage.id })
    .from(couponUsage)
    .where(
      and(eq(couponUsage.couponId, found.id), eq(couponUsage.userId, userId)),
    );

  // Placing an order releases the customer's unpaid ones, so their uses are free
  const held = await client
    .select({ id: shopOrder.id })
    .from(shopOrder)
    .where(and(unpaidCardOrders(userId), eq(shopOrder.couponCode, code)));

  if (found.usedCount - held.length >= found.usageLimit) {
    throw new ValidationError("This coupon has reached its usage limit");
  }
  if (usages.length - held.length >= found.perUserLimit) {
    throw new ValidationError(
      "You have already used this coupon the maximum allowed times",
    );
  }
  return found;
}
