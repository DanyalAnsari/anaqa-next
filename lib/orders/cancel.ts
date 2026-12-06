import "server-only";
import { and, desc, eq, sql } from "drizzle-orm";
import type { db } from "@/database";
import {
  coupon,
  couponUsage,
  orderItem,
  orderStatusHistory,
  product,
  productVariant,
  shopOrder,
  type ShopOrder,
} from "@/database/schemas";

export type Transaction = Parameters<
  Parameters<typeof db.transaction>[0]
>[0];

interface CancelOrderInput {
  orderId: string;
  expectedStatus: ShopOrder["status"];
  expectedPaymentStatus: ShopOrder["paymentStatus"];
  /** New payment status; unchanged when omitted. */
  paymentStatus?: ShopOrder["paymentStatus"];
  note: string | null;
  /** Restore variant/product stock; defaults to true (skip for damaged items). */
  restoreInventory?: boolean;
}

/**
 * Cancels an order and releases its stock and coupon use.
 * Returns false, changing nothing, if the order is no longer in the expected state.
 */
export async function cancelOrder(
  tx: Transaction,
  input: CancelOrderInput,
): Promise<boolean> {
  const { orderId, paymentStatus } = input;

  const [order] = await tx
    .update(shopOrder)
    .set({
      status: "cancelled",
      updatedAt: new Date(),
      ...(paymentStatus ? { paymentStatus } : {}),
    })
    .where(
      and(
        eq(shopOrder.id, orderId),
        eq(shopOrder.status, input.expectedStatus),
        eq(shopOrder.paymentStatus, input.expectedPaymentStatus),
      ),
    )
    .returning({ couponCode: shopOrder.couponCode, userId: shopOrder.userId });

  if (!order) return false;

  // Lock the coupon, then variants by id, as placeOrder does, to avoid deadlocks
  if (order.couponCode) {
    await releaseCoupon(tx, order.couponCode, order.userId);
  }
  if (input.restoreInventory !== false) {
    await restoreStock(tx, orderId);
  }
  await tx
    .insert(orderStatusHistory)
    .values({ orderId, status: "cancelled", note: input.note });

  return true;
}

async function restoreStock(tx: Transaction, orderId: string) {
  const items = await tx
    .select({
      productVariantId: orderItem.productVariantId,
      quantity: orderItem.quantity,
    })
    .from(orderItem)
    .where(eq(orderItem.orderId, orderId))
    .orderBy(orderItem.productVariantId);

  for (const item of items) {
    if (!item.productVariantId) continue;

    const [variant] = await tx
      .update(productVariant)
      .set({ stock: sql`${productVariant.stock} + ${item.quantity}` })
      .where(eq(productVariant.id, item.productVariantId))
      .returning({ productId: productVariant.productId });

    if (variant) {
      await tx
        .update(product)
        .set({
          totalStock: sql`${product.totalStock} + ${item.quantity}`,
          soldCount: sql`GREATEST(0, ${product.soldCount} - ${item.quantity})`,
        })
        .where(eq(product.id, variant.productId));
    }
  }
}

async function releaseCoupon(tx: Transaction, code: string, userId: string) {
  const [usedCoupon] = await tx
    .select({ id: coupon.id })
    .from(coupon)
    .where(eq(coupon.code, code))
    .limit(1);

  if (!usedCoupon) return;

  await tx
    .update(coupon)
    .set({ usedCount: sql`GREATEST(0, ${coupon.usedCount} - 1)` })
    .where(eq(coupon.id, usedCoupon.id));

  const [usage] = await tx
    .select({ id: couponUsage.id })
    .from(couponUsage)
    .where(
      and(
        eq(couponUsage.couponId, usedCoupon.id),
        eq(couponUsage.userId, userId),
      ),
    )
    .orderBy(desc(couponUsage.usedAt))
    .limit(1);

  if (usage) {
    await tx.delete(couponUsage).where(eq(couponUsage.id, usage.id));
  }
}
