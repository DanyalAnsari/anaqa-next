"use server";

import { db } from "@/database";
import { review, product } from "@/database/schemas";
import { eq, and, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireUserSession } from "@/lib/auth/server";
import { uuidSchema } from "@/lib/validations/common";
import { isAppError, ValidationError, NotFoundError } from "@/lib/errors";
import type { ActionResult } from "@/types";
import {
  updateReviewMutationSchema,
  type UpdateReviewInput,
} from "./validations";
import { getReviewById } from "./queries";

export async function updateReview(
  reviewId: string,
  input: UpdateReviewInput,
): Promise<ActionResult> {
  try {
    const session = await requireUserSession("/auth/sign-in");

    const validId = uuidSchema.safeParse(reviewId);
    if (!validId.success) throw new ValidationError("Invalid review ID");
    reviewId = validId.data;

    const parsed = updateReviewMutationSchema.safeParse(input);
    if (!parsed.success) {
      throw new ValidationError(
        parsed.error.issues[0]?.message ?? "Invalid input",
      );
    }

    // Verify ownership
    const existing = await getReviewById(reviewId, session.user.id);
    if (!existing) {
      throw new NotFoundError("Review");
    }

    await db
      .update(review)
      .set({
        rating: parsed.data.rating,
        title: parsed.data.title,
        comment: parsed.data.comment,
        isApproved: false, // Re-submit for moderation after edit
        updatedAt: new Date(),
      })
      .where(eq(review.id, reviewId));

    // Recalculate product average rating
    await recalculateProductRating(existing.productId);

    revalidatePath("/account/reviews");
    revalidatePath(`/products/${existing.productSlug}`);

    return { success: true };
  } catch (error) {
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to update review",
    };
  }
}

export async function deleteReview(reviewId: string): Promise<ActionResult> {
  try {
    const session = await requireUserSession("/auth/sign-in");

    const validId = uuidSchema.safeParse(reviewId);
    if (!validId.success) throw new ValidationError("Invalid review ID");
    reviewId = validId.data;

    // Verify ownership
    const existing = await getReviewById(reviewId, session.user.id);
    if (!existing) {
      throw new NotFoundError("Review");
    }

    await db
      .delete(review)
      .where(and(eq(review.id, reviewId), eq(review.userId, session.user.id)));

    // Recalculate product average rating
    await recalculateProductRating(existing.productId);

    revalidatePath("/account/reviews");
    revalidatePath(`/products/${existing.productSlug}`);

    return { success: true };
  } catch (error) {
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to delete review",
    };
  }
}

async function recalculateProductRating(productId: string) {
  const [stats] = await db
    .select({
      avgRating: sql<number>`COALESCE(AVG(${review.rating}), 0)`,
      count: sql<number>`COUNT(*)::int`,
    })
    .from(review)
    .where(and(eq(review.productId, productId), eq(review.isApproved, true)));

  await db
    .update(product)
    .set({
      averageRating: String(Number(stats.avgRating).toFixed(2)),
      reviewCount: stats.count,
      updatedAt: new Date(),
    })
    .where(eq(product.id, productId));
}
