"use server";

import { db } from "@/database";
import { shopOrder, orderStatusHistory } from "@/database/schemas";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/server";
import { isAppError, ValidationError, NotFoundError } from "@/lib/errors";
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
      .select({ status: shopOrder.status })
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
      await tx
        .update(shopOrder)
        .set({ status: newStatus, updatedAt: new Date() })
        .where(eq(shopOrder.id, orderId));

      await tx.insert(orderStatusHistory).values({
        orderId,
        status: newStatus,
        note: note || null,
        occurredAt: new Date(),
      });
    });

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
