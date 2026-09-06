// app/account/reviews/actions.ts
"use server";

import { db } from "@/database";
import { review, product } from "@/database/schemas";
import { eq, and, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getServerSession } from "@/lib/actions";

type ActionResult = { success: true } | { success: false; error: string };

import { reviewMutationSchema } from "@/lib/validations/account";
import { uuidSchema } from "@/lib/validations/common";
const updateReviewMutationSchema = reviewMutationSchema.omit({
  productId: true,
});
export type UpdateReviewInput = z.input<typeof updateReviewMutationSchema>;

export async function updateReview(
  reviewId: string,
  input: UpdateReviewInput,
): Promise<ActionResult> {
  try {
    const session = await getServerSession();

    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized" };
    }

    const validId = uuidSchema.safeParse(reviewId);
    if (!validId.success) return { success: false, error: "Invalid review ID" };
    reviewId = validId.data;
    const parsed = updateReviewMutationSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message ?? "Invalid input",
      };
    }

    // Verify ownership
    const [existing] = await db
      .select({
        id: review.id,
        productId: review.productId,
        productSlug: product.slug,
      })
      .from(review)
      .where(and(eq(review.id, reviewId), eq(review.userId, session.user.id)))
      .limit(1);

    if (!existing) {
      return { success: false, error: "Review not found" };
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
    console.error("Update review error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to update review",
    };
  }
}

export async function deleteReview(reviewId: string): Promise<ActionResult> {
  try {
    const session = await getServerSession();

    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized" };
    }

    // Verify ownership
    const [existing] = await db
      .select({
        id: review.id,
        productId: review.productId,
        productSlug: product.slug,
      })
      .from(review)
      .where(and(eq(review.id, reviewId), eq(review.userId, session.user.id)))
      .limit(1);

    if (!existing) {
      return { success: false, error: "Review not found" };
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
    console.error("Delete review error:", error);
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
