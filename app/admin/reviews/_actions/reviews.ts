"use server";

import { db } from "@/database";
import { review, product } from "@/database/schemas";
import { and, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/server";
import { uuidSchema } from "@/lib/validations/common";

type Result = { success: true } | { success: false; error: string };
const invalidate = () => {
  revalidatePath("/admin/reviews");
  revalidatePath("/shop");
  revalidatePath("/");
  revalidatePath("/products/[slug]", "page");
};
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
      averageRating: `${Math.round(Number(stats.avg) * 100) / 100}`,
      reviewCount: Number(stats.count),
    })
    .where(eq(product.id, productId));
}
async function getProductId(id: string) {
  uuidSchema.parse(id);
  const [result] = await db
    .select({ productId: review.productId })
    .from(review)
    .where(eq(review.id, id))
    .limit(1);
  return result?.productId;
}
export async function approveReview(id: string): Promise<Result> {
  try {
    await requireAdmin();
    const productId = await getProductId(id);
    if (!productId) return { success: false, error: "Review not found" };
    await db
      .update(review)
      .set({ isApproved: true, updatedAt: new Date() })
      .where(eq(review.id, id));
    await recalculateProductRating(productId);
    invalidate();
    return { success: true };
  } catch {
    return { success: false, error: "Failed to approve review" };
  }
}
export async function rejectReview(id: string): Promise<Result> {
  try {
    await requireAdmin();
    const productId = await getProductId(id);
    if (!productId) return { success: false, error: "Review not found" };
    await db
      .update(review)
      .set({ isApproved: false, updatedAt: new Date() })
      .where(eq(review.id, id));
    await recalculateProductRating(productId);
    invalidate();
    return { success: true };
  } catch {
    return { success: false, error: "Failed to reject review" };
  }
}
export async function deleteReview(id: string): Promise<Result> {
  try {
    await requireAdmin();
    const productId = await getProductId(id);
    if (!productId) return { success: false, error: "Review not found" };
    await db.delete(review).where(eq(review.id, id));
    await recalculateProductRating(productId);
    invalidate();
    return { success: true };
  } catch {
    return { success: false, error: "Failed to delete review" };
  }
}
