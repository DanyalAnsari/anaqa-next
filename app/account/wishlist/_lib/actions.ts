"use server";

import { requireUserSession } from "@/lib/auth/server";
import { uuidSchema } from "@/lib/validations/common";
import { eq, and } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/database";
import { wishlist } from "@/database/schemas";
import { isAppError, ValidationError } from "@/lib/errors";
import type { ActionResult } from "@/types";

function revalidateWishlist() {
  revalidatePath("/account/wishlist");
  revalidatePath("/account");
}

export async function removeFromWishlist(
  productId: string,
): Promise<ActionResult> {
  try {
    const session = await requireUserSession("/auth/sign-in");

    const parsedProductId = uuidSchema.safeParse(productId);
    if (!parsedProductId.success) {
      throw new ValidationError("Invalid product ID");
    }

    await db
      .delete(wishlist)
      .where(
        and(
          eq(wishlist.userId, session.user.id),
          eq(wishlist.productId, parsedProductId.data),
        ),
      );

    revalidateWishlist();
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
          : "Failed to remove from wishlist",
    };
  }
}

export async function clearWishlist(): Promise<ActionResult> {
  try {
    const session = await requireUserSession("/auth/sign-in");

    await db.delete(wishlist).where(eq(wishlist.userId, session.user.id));

    revalidateWishlist();
    return { success: true };
  } catch (error) {
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to clear wishlist",
    };
  }
}
