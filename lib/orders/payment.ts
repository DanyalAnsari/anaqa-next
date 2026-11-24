import "server-only";
import { and, eq, gt, inArray, lte, sql } from "drizzle-orm";
import { db } from "@/database";
import {
  cart,
  cartItem,
  orderItem,
  orderStatusHistory,
  shopOrder,
  type ShopOrder,
} from "@/database/schemas";
import { cancelOrder, type Transaction } from "./cancel";
import { refundPayment } from "./refund";

interface SessionInput {
  orderId: string;
  sessionId: string;
}

// The row lock keeps duplicate events and admin actions from racing
async function lockOrder(tx: Transaction, orderId: string) {
  const [order] = await tx
    .select()
    .from(shopOrder)
    .where(eq(shopOrder.id, orderId))
    .limit(1)
    .for("update");
  return order;
}

/** Records a card payment. Returns the order only if this call confirmed it. */
export async function confirmPayment({
  orderId,
  sessionId,
  paymentIntentId,
}: SessionInput & {
  paymentIntentId: string | null;
}): Promise<ShopOrder | null> {
  return db.transaction(async (tx) => {
    const order = await lockOrder(tx, orderId);
    if (
      !order ||
      order.paymentStatus === "paid" ||
      order.paymentStatus === "refunded"
    ) {
      return null;
    }

    if (order.status === "cancelled") {
      await refundPayment(paymentIntentId);
      await tx
        .update(shopOrder)
        .set({
          paymentStatus: "refunded",
          stripePaymentIntentId: paymentIntentId,
        })
        .where(eq(shopOrder.id, orderId));
      await tx.insert(orderStatusHistory).values({
        orderId,
        status: "cancelled",
        note: `Payment received after cancellation and refunded (Session: ${sessionId})`,
      });
      return null;
    }

    const status = order.status === "pending" ? "confirmed" : order.status;
    await tx
      .update(shopOrder)
      .set({
        paymentStatus: "paid",
        status,
        stripePaymentIntentId: paymentIntentId,
        paidAt: new Date(),
      })
      .where(eq(shopOrder.id, orderId));
    await tx.insert(orderStatusHistory).values({
      orderId,
      status,
      note: `Payment confirmed via Stripe (Session: ${sessionId})`,
    });
    await removeOrderedItemsFromCart(tx, order);
    return order;
  });
}

/** Cancels an unpaid pending order and returns its stock. */
export async function expireOrder({ orderId, sessionId }: SessionInput) {
  await db.transaction(async (tx) => {
    const order = await lockOrder(tx, orderId);
    if (order?.status !== "pending" || order.paymentStatus === "paid") return;

    await cancelOrder(tx, {
      orderId,
      expectedStatus: "pending",
      expectedPaymentStatus: order.paymentStatus,
      paymentStatus: "failed",
      note: `Stripe checkout session expired (${sessionId})`,
    });
  });
}

/**
 * Cancels a customer's unpaid card orders so a new order can use their stock
 * and coupon. A late payment on one is refunded by confirmPayment.
 */
export async function releaseUnpaidOrders(tx: Transaction, userId: string) {
  const orders = await tx
    .select({ id: shopOrder.id, paymentStatus: shopOrder.paymentStatus })
    .from(shopOrder)
    .where(
      and(
        eq(shopOrder.userId, userId),
        eq(shopOrder.paymentMethod, "card"),
        eq(shopOrder.status, "pending"),
        inArray(shopOrder.paymentStatus, ["pending", "failed"]),
      ),
    )
    .orderBy(shopOrder.id)
    .for("update");

  for (const order of orders) {
    await cancelOrder(tx, {
      orderId: order.id,
      expectedStatus: "pending",
      expectedPaymentStatus: order.paymentStatus,
      paymentStatus: "failed",
      note: "Replaced by a new order",
    });
  }
}

/** Keeps anything the customer added to the cart after ordering. */
async function removeOrderedItemsFromCart(tx: Transaction, order: ShopOrder) {
  const [userCart] = await tx
    .select({ id: cart.id })
    .from(cart)
    .where(eq(cart.userId, order.userId))
    .limit(1);
  if (!userCart) return;

  const items = await tx
    .select({
      productVariantId: orderItem.productVariantId,
      quantity: orderItem.quantity,
    })
    .from(orderItem)
    .where(eq(orderItem.orderId, order.id));

  for (const { productVariantId, quantity } of items) {
    if (!productVariantId) continue;
    const inCart = and(
      eq(cartItem.cartId, userCart.id),
      eq(cartItem.productVariantId, productVariantId),
    );
    // Delete first, so a reduced row is not deleted as well
    await tx
      .delete(cartItem)
      .where(and(inCart, lte(cartItem.quantity, quantity)));
    await tx
      .update(cartItem)
      .set({ quantity: sql`${cartItem.quantity} - ${quantity}` })
      .where(and(inCart, gt(cartItem.quantity, quantity)));
  }

  if (order.couponCode) {
    await tx
      .update(cart)
      .set({ couponCode: null })
      .where(
        and(eq(cart.id, userCart.id), eq(cart.couponCode, order.couponCode)),
      );
  }
}
