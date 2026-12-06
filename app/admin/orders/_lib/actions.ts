"use server";

import { db } from "@/database";
import { shopOrder, orderStatusHistory } from "@/database/schemas";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { requireAdmin } from "@/lib/auth/server";
import {
  AppError,
  ConflictError,
  handleActionError,
  ValidationError,
  NotFoundError,
} from "@/lib/errors";
import { cancelOrder } from "@/lib/orders/cancel";
import { refundPayment } from "@/lib/orders/refund";
import { VALID_TRANSITIONS, type OrderStatus } from "./dto";
import {
  updateOrderStatusSchema,
  updateAdminNoteSchema,
  type UpdateOrderStatusInput,
  type UpdateAdminNoteInput,
} from "./validations";
import type { ActionResult } from "@/types";

const ORDER_CHANGED = "This order has changed. Refresh and try again.";

function revalidateOrder(orderId: string) {
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/admin/orders");
  revalidatePath("/admin");
}

async function refundOrder(orderId: string, paymentIntentId: string | null) {
  try {
    await refundPayment(paymentIntentId);
  } catch (error) {
    console.error(`Refund failed for order ${orderId}:`, error);
    throw new AppError(
      "Refund failed. The order was not cancelled.",
      "EXTERNAL_SERVICE_ERROR",
      502,
    );
  }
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
    const { orderId, status: newStatus, note, damaged } = parsed.data;

    let refunded = false;

    try {
      await db.transaction(async (tx) => {
        // Lock the order so concurrent updates cannot refund or restock it twice
        const [order] = await tx
          .select({
            status: shopOrder.status,
            paymentMethod: shopOrder.paymentMethod,
            paymentStatus: shopOrder.paymentStatus,
            stripePaymentIntentId: shopOrder.stripePaymentIntentId,
          })
          .from(shopOrder)
          .where(eq(shopOrder.id, orderId))
          .limit(1)
          .for("update");

        if (!order) {
          throw new NotFoundError("Order", orderId);
        }

        const currentStatus: OrderStatus = order.status;
        if (!VALID_TRANSITIONS[currentStatus].includes(newStatus)) {
          throw new ValidationError(
            `Cannot transition from ${currentStatus} to ${newStatus}`,
          );
        }

        if (newStatus === "cancelled") {
          if (
            order.paymentMethod === "card" &&
            order.paymentStatus === "paid"
          ) {
            await refundOrder(orderId, order.stripePaymentIntentId);
            refunded = true;
          } else if (
            order.paymentMethod === "cod" &&
            order.paymentStatus === "paid"
          ) {
            refunded = true;
          }

          const cancelled = await cancelOrder(tx, {
            orderId,
            expectedStatus: currentStatus,
            expectedPaymentStatus: order.paymentStatus,
            paymentStatus: refunded ? "refunded" : undefined,
            note: note || null,
            restoreInventory: !damaged,
          });
          if (!cancelled) throw new ConflictError(ORDER_CHANGED);
          return;
        }

        // Cash is collected on delivery
        const collectedCash =
          newStatus === "delivered" &&
          order.paymentMethod === "cod" &&
          order.paymentStatus !== "paid";

        const [updated] = await tx
          .update(shopOrder)
          .set({
            status: newStatus,
            updatedAt: new Date(),
            ...(collectedCash
              ? { paymentStatus: "paid" as const, paidAt: new Date() }
              : {}),
          })
          .where(
            and(eq(shopOrder.id, orderId), eq(shopOrder.status, currentStatus)),
          )
          .returning({ id: shopOrder.id });
        if (!updated) throw new ConflictError(ORDER_CHANGED);

        await tx.insert(orderStatusHistory).values({
          orderId,
          status: newStatus,
          note: note || null,
          occurredAt: new Date(),
        });
      });
    } catch (error) {
      if (refunded) {
        console.error(
          `Order ${orderId} was refunded in Stripe but not cancelled:`,
          error,
        );
        throw new AppError(
          "Payment was refunded but the order was not cancelled. Please retry.",
        );
      }
      throw error;
    }

    revalidateOrder(orderId);
    return { success: true };
  } catch (error) {
    unstable_rethrow(error);
    return handleActionError(error, "Failed to update order status");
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
    unstable_rethrow(error);
    return handleActionError(error, "Failed to update admin note");
  }
}
