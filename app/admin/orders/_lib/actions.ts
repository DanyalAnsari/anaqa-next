"use server";

import { db } from "@/database";
import {
  shopOrder,
  orderStatusHistory,
  orderItem,
  productVariant,
  product,
  coupon,
  couponUsage,
} from "@/database/schemas";
import { eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/server";
import { isAppError, ValidationError, NotFoundError } from "@/lib/errors";
import { stripe } from "@/lib/stripe";
import { VALID_TRANSITIONS, type OrderStatus } from "./dto";
import {
  updateOrderStatusSchema,
  updateAdminNoteSchema,
  type UpdateOrderStatusInput,
  type UpdateAdminNoteInput,
} from "./validations";
import type { ActionResult } from "@/types";

function revalidateOrder(orderId: string) {
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/admin/orders");
  revalidatePath("/admin");
}

export async function updateOrderStatus(
  input: UpdateOrderStatusInput,
): Promise<ActionResult> {
  try {
    await requireAdmin();

    const parsed = updateOrderStatusSchema.safeParse(input);
    if (!parsed.success) {
      throw new ValidationError(
        parsed.error.issues[0]?.message ?? "Invalid order status data",
      );
    }
    const { orderId, status: newStatus, note } = parsed.data;

    const [order] = await db
      .select({
        status: shopOrder.status,
        paymentMethod: shopOrder.paymentMethod,
        paymentStatus: shopOrder.paymentStatus,
        stripePaymentIntentId: shopOrder.stripePaymentIntentId,
        couponCode: shopOrder.couponCode,
        userId: shopOrder.userId,
      })
      .from(shopOrder)
      .where(eq(shopOrder.id, orderId))
      .limit(1);

    if (!order) {
      throw new NotFoundError("Order", orderId);
    }

    const currentStatus = order.status as OrderStatus;
    const allowedTransitions = VALID_TRANSITIONS[currentStatus] ?? [];
    if (!allowedTransitions.includes(newStatus)) {
      throw new ValidationError(
        `Cannot transition from ${currentStatus} to ${newStatus}`,
      );
    }

    await db.transaction(async (tx) => {
      // If marking delivered or paid on COD orders, mark paymentStatus as paid and set paidAt
      const updateData: Partial<typeof shopOrder.$inferInsert> = {
        status: newStatus,
        updatedAt: new Date(),
      };

      if (
        newStatus === "delivered" &&
        order.paymentMethod === "cod" &&
        order.paymentStatus !== "paid"
      ) {
        updateData.paymentStatus = "paid";
        updateData.paidAt = new Date();
      } else if (newStatus === "cancelled") {
        updateData.status = "cancelled";
        if (order.paymentStatus === "paid") {
          updateData.paymentStatus = "refunded";
        }
      }

      await tx
        .update(shopOrder)
        .set(updateData)
        .where(eq(shopOrder.id, orderId));

      await tx.insert(orderStatusHistory).values({
        orderId,
        status: newStatus,
        note: note || null,
        occurredAt: new Date(),
      });

      // If order is cancelled, restore stock, decrement soldCount if applied, and restore coupon usage
      if (newStatus === "cancelled" && currentStatus !== "cancelled") {
        const items = await tx
          .select({
            productVariantId: orderItem.productVariantId,
            quantity: orderItem.quantity,
          })
          .from(orderItem)
          .where(eq(orderItem.orderId, orderId));

        for (const item of items) {
          if (item.productVariantId) {
            const [v] = await tx
              .update(productVariant)
              .set({ stock: sql`${productVariant.stock} + ${item.quantity}` })
              .where(eq(productVariant.id, item.productVariantId))
              .returning({ productId: productVariant.productId });

            if (v?.productId) {
              await tx
                .update(product)
                .set({
                  totalStock: sql`${product.totalStock} + ${item.quantity}`,
                  soldCount: sql`GREATEST(0, ${product.soldCount} - ${item.quantity})`,
                })
                .where(eq(product.id, v.productId));
            }
          }
        }

        if (order.couponCode) {
          const [cpn] = await tx
            .select({ id: coupon.id })
            .from(coupon)
            .where(eq(coupon.code, order.couponCode))
            .limit(1);

          if (cpn) {
            await tx
              .update(coupon)
              .set({ usedCount: sql`GREATEST(0, ${coupon.usedCount} - 1)` })
              .where(eq(coupon.id, cpn.id));

            await tx
              .delete(couponUsage)
              .where(
                eq(couponUsage.couponId, cpn.id),
              );
          }
        }
      }
    });

    // If order was paid via card with Stripe payment intent and cancelled, process refund
    if (
      newStatus === "cancelled" &&
      order.stripePaymentIntentId &&
      order.paymentStatus === "paid"
    ) {
      try {
        await stripe.refunds.create({
          payment_intent: order.stripePaymentIntentId,
        });
      } catch (refundError) {
        console.error("Failed to issue Stripe refund for cancelled order:", refundError);
      }
    }

    revalidateOrder(orderId);
    return { success: true };
  } catch (error) {
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to update order status",
    };
  }
}

export async function updateAdminNote(
  input: UpdateAdminNoteInput,
): Promise<ActionResult> {
  try {
    await requireAdmin();

    const parsed = updateAdminNoteSchema.safeParse(input);
    if (!parsed.success) {
      throw new ValidationError(
        parsed.error.issues[0]?.message ?? "Invalid admin note data",
      );
    }
    const { orderId, note } = parsed.data;

    const [updated] = await db
      .update(shopOrder)
      .set({ adminNote: note, updatedAt: new Date() })
      .where(eq(shopOrder.id, orderId))
      .returning({ id: shopOrder.id });

    if (!updated) {
      throw new NotFoundError("Order", orderId);
    }

    revalidateOrder(orderId);
    return { success: true };
  } catch (error) {
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to update admin note",
    };
  }
}
