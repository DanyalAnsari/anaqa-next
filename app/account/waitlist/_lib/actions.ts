"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/database";
import { waitlist } from "@/database/schemas";
import { requireUserSession } from "@/lib/auth/server";
import { uuidSchema } from "@/lib/validations/common";
import { isAppError, ValidationError, NotFoundError } from "@/lib/errors";
import type { ActionResult } from "@/types";

export function revalidateWaitlist() {
  revalidatePath("/account/waitlist");
  revalidatePath("/account");
}

export async function removeFromWaitlist(
  waitlistId: string,
): Promise<ActionResult> {
  try {
    const session = await requireUserSession("/auth/sign-in");
    const parsedId = uuidSchema.safeParse(waitlistId);
    if (!parsedId.success) {
      throw new ValidationError("Invalid waitlist ID");
    }

    const deleted = await db
      .delete(waitlist)
      .where(
        and(
          eq(waitlist.id, parsedId.data),
          eq(waitlist.userId, session.user.id),
        ),
      )
      .returning({ id: waitlist.id });

    if (!deleted.length) {
      throw new NotFoundError("Waitlist entry");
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
          : "Failed to remove from waitlist",
    };
  }
}
