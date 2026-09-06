"use server";

import { db } from "@/database";
import { waitlist } from "@/database/schemas";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/server";
import { uuidSchema } from "@/lib/validations/common";

type Result = { success: true } | { success: false; error: string };
export async function markNotified(id: string): Promise<Result> {
  try {
    await requireAdmin();
    uuidSchema.parse(id);
    await db
      .update(waitlist)
      .set({ notified: true, notifiedAt: new Date() })
      .where(eq(waitlist.id, id));
    revalidatePath("/admin/waitlist");
    return { success: true };
  } catch {
    return { success: false, error: "Failed to update" };
  }
}
export async function deleteWaitlistEntry(id: string): Promise<Result> {
  try {
    await requireAdmin();
    uuidSchema.parse(id);
    await db.delete(waitlist).where(eq(waitlist.id, id));
    revalidatePath("/admin/waitlist");
    return { success: true };
  } catch {
    return { success: false, error: "Failed to delete" };
  }
}
