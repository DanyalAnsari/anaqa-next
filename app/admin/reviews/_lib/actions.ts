"use server";

import { db } from "@/database";
import { review, product } from "@/database/schemas";
import { and, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/server";
import { isAppError, ValidationError, NotFoundError } from "@/lib/errors";
import { revalidateStorefrontCatalog } from "@/lib/cache/revalidate";
import { revalidateTag } from "next/cache";
import { CACHE_TAGS } from "@/lib/cache/tags";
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

async function recalculateProductRating(productId: string) {
  const [stats] = await db
    .select({
      avg: sql<number>`COALESCE(AVG(${review.rating}), 0)`,
      count: sql<number>`COUNT(*)`,
    })
    .from(review)
    .where(and(eq(review.productId, productId), eq(review.isApproved, true)));

  await db
    .update(product)
    .set({
      averageRating: `${Math.round(Number(stats?.avg ?? 0) * 100) / 100}`,
      reviewCount: Number(stats?.count ?? 0),
    })
    .where(eq(product.id, productId));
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
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to approve review",
    };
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
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to reject review",
    };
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
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to delete review",
    };
  }
}
