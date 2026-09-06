"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/database";
import { waitlist } from "@/database/schemas";
import { getServerSession } from "@/lib/actions";

type ActionResult = { success: true } | { success: false; error: string };

export async function removeFromWaitlist(
  waitlistId: string,
): Promise<ActionResult> {
  try {
    const session = await getServerSession();
    if (!session?.user?.id) return { success: false, error: "Unauthorized" };
    const parsedId = z.uuid().safeParse(waitlistId);
    if (!parsedId.success)
      return { success: false, error: "Invalid waitlist ID" };
    const deleted = await db
      .delete(waitlist)
      .where(
        and(
          eq(waitlist.id, parsedId.data),
          eq(waitlist.userId, session.user.id),
        ),
      )
      .returning({ id: waitlist.id });
    if (!deleted.length)
      return { success: false, error: "Waitlist entry not found" };
    revalidatePath("/account/waitlist");
    revalidatePath("/account");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Failed to remove from waitlist",
    };
  }
}
