"use server";

import { db } from "@/database";
import { waitlist } from "@/database/schemas";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/server";
import { isAppError, ValidationError, NotFoundError } from "@/lib/errors";
import { waitlistActionSchema } from "./validations";
import type { ActionResult } from "@/types";

function revalidateWaitlist() {
  revalidatePath("/admin/waitlist");
  revalidatePath("/admin");
}

export async function markNotified(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();

    const parsed = waitlistActionSchema.safeParse({ id });
    if (!parsed.success) {
      throw new ValidationError("Invalid waitlist ID");
    }

    const [updated] = await db
      .update(waitlist)
      .set({ notified: true, notifiedAt: new Date() })
      .where(eq(waitlist.id, parsed.data.id))
      .returning({ id: waitlist.id });

    if (!updated) {
      throw new NotFoundError("Waitlist entry", parsed.data.id);
    }

    revalidateWaitlist();
    return { success: true };
  } catch (error) {
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Failed to update waitlist entry",
    };
  }
}

export async function deleteWaitlistEntry(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();

    const parsed = waitlistActionSchema.safeParse({ id });
    if (!parsed.success) {
      throw new ValidationError("Invalid waitlist ID");
    }

    await db.delete(waitlist).where(eq(waitlist.id, parsed.data.id));

    revalidateWaitlist();
    return { success: true };
  } catch (error) {
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Failed to delete waitlist entry",
    };
  }
}
