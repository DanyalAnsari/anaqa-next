"use server";

import { db } from "@/database";
import { shopOrder, orderStatusHistory } from "@/database/schemas";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/server";
import { uuidSchema } from "@/lib/validations/common";
import { z } from "zod";
import { VALID_TRANSITIONS, type OrderStatus } from "../_lib/data";

type Result = { success: true } | { success: false; error: string };
const noteSchema = z.string().trim().max(2000).optional();

export async function updateOrderStatus(
  orderId: string,
  newStatus: OrderStatus,
  note?: string,
): Promise<Result> {
  try {
    await requireAdmin();
    uuidSchema.parse(orderId);
    noteSchema.parse(note);
    const [order] = await db
      .select({ status: shopOrder.status })
      .from(shopOrder)
      .where(eq(shopOrder.id, orderId))
      .limit(1);
    if (!order) return { success: false, error: "Order not found" };
    if (!(VALID_TRANSITIONS[order.status] ?? []).includes(newStatus))
      return {
        success: false,
        error: `Cannot transition from ${order.status} to ${newStatus}`,
      };
    await db.transaction(async (tx) => {
      await tx
        .update(shopOrder)
        .set({ status: newStatus, updatedAt: new Date() })
        .where(eq(shopOrder.id, orderId));
      await tx
        .insert(orderStatusHistory)
        .values({
          orderId,
          status: newStatus,
          note: note || null,
          occurredAt: new Date(),
        });
    });
    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath("/admin/orders");
    revalidatePath("/admin");
    return { success: true };
  } catch (error) {
    console.error("Update order status error:", error);
    return { success: false, error: "Failed to update order status" };
  }
}

export async function updateAdminNote(
  orderId: string,
  note: string,
): Promise<Result> {
  try {
    await requireAdmin();
    uuidSchema.parse(orderId);
    const value = z.string().trim().max(5000).parse(note);
    await db
      .update(shopOrder)
      .set({ adminNote: value, updatedAt: new Date() })
      .where(eq(shopOrder.id, orderId));
    revalidatePath(`/admin/orders/${orderId}`);
    return { success: true };
  } catch {
    return { success: false, error: "Failed to update note" };
  }
}
