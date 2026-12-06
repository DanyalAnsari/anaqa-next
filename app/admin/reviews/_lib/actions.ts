"use server";

import { db } from "@/database";
import { review } from "@/database/schemas";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { requireAdmin } from "@/lib/auth/server";
import {
  handleActionError,
  ValidationError,
  NotFoundError,
} from "@/lib/errors";
import { revalidateStorefrontCatalog } from "@/lib/cache/revalidate";
import { revalidateTag } from "next/cache";
import { CACHE_TAGS } from "@/lib/cache/tags";
import { recalculateProductRating } from "@/lib/reviews/recalculate";
import { reviewActionSchema } from "./validations";
import type { ActionResult } from "@/types";

function revalidateReviews(productId?: string) {
  revalidatePath("/admin/reviews");
  revalidatePath("/admin");
  revalidateStorefrontCatalog();
  if (productId) {
    revalidateTag(CACHE_TAGS.productReviews(productId), "max");
  }
}

async function getReviewProductId(id: string): Promise<string> {
  const parsed = reviewActionSchema.safeParse({ id });
  if (!parsed.success) {
    throw new ValidationError("Invalid review ID");
  }

  const [result] = await db
    .select({ productId: review.productId })
    .from(review)
    .where(eq(review.id, parsed.data.id))
    .limit(1);

  if (!result) {
    throw new NotFoundError("Review", parsed.data.id);
  }

  return result.productId;
}

export async function approveReview(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    const productId = await getReviewProductId(id);

    await db
      .update(review)
      .set({ isApproved: true, updatedAt: new Date() })
      .where(eq(review.id, id));

    await recalculateProductRating(productId);
    revalidateReviews(productId);
    return { success: true };
  } catch (error) {
    unstable_rethrow(error);
    return handleActionError(error, "Failed to approve review");
  }
}

export async function rejectReview(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    const productId = await getReviewProductId(id);

    await db
      .update(review)
      .set({ isApproved: false, updatedAt: new Date() })
      .where(eq(review.id, id));

    await recalculateProductRating(productId);
    revalidateReviews(productId);
    return { success: true };
  } catch (error) {
    unstable_rethrow(error);
    return handleActionError(error, "Failed to reject review");
  }
}

export async function deleteReview(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    const productId = await getReviewProductId(id);

    await db.delete(review).where(eq(review.id, id));

    await recalculateProductRating(productId);
    revalidateReviews(productId);
    return { success: true };
  } catch (error) {
    unstable_rethrow(error);
    return handleActionError(error, "Failed to delete review");
  }
}
