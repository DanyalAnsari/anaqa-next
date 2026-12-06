import "server-only";

import { and, eq, sql } from "drizzle-orm";
import { db } from "@/database";
import { product, review } from "@/database/schemas";

export async function recalculateProductRating(productId: string) {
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
