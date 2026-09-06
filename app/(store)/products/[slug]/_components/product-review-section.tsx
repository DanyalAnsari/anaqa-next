import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "@/database";
import { review, user } from "@/database/schemas";
import { getProductBySlug } from "@/database/data/products";
import { ProductReviews } from "./product-reviews";

type ProductPromise = ReturnType<typeof getProductBySlug>;

export default async function ProductReviewsSection({
  productPromise,
}: {
  productPromise: ProductPromise;
}) {
  const prod = await productPromise;

  if (!prod) return null;

  const [reviewRows, statsRows] = await Promise.all([
    db
      .select({
        id: review.id,
        rating: review.rating,
        title: review.title,
        comment: review.comment,
        isVerifiedPurchase: review.isVerifiedPurchase,
        createdAt: review.createdAt,
        userName: user.name,
      })
      .from(review)
      .innerJoin(user, eq(review.userId, user.id))
      .where(and(eq(review.productId, prod.id), eq(review.isApproved, true)))
      .orderBy(desc(review.createdAt))
      .limit(5),

    db
      .select({
        total: sql<number>`count(*)::int`,
        avg: sql<number>`coalesce(avg(${review.rating}), 0)`,
      })
      .from(review)
      .where(and(eq(review.productId, prod.id), eq(review.isApproved, true))),
  ]);

  const stats = statsRows[0] ?? { total: 0, avg: 0 };

  return (
    <section className="pb-8 md:pb-12">
      <div className="container-wide">
        <div className="mt-12 pt-8 border-t border-border">
          <ProductReviews
            productId={prod.id}
            reviews={reviewRows.map((r) => ({
              ...r,
              createdAt: r.createdAt.toISOString(),
            }))}
            totalReviews={stats.total}
            averageRating={Number(stats.avg)}
          />
        </div>
      </div>
    </section>
  );
}
