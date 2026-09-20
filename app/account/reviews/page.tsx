import { requireUserSession } from "@/lib/auth/server";
import { db } from "@/database";
import { review, product } from "@/database/schemas";
import { eq, desc } from "drizzle-orm";
import { ReviewsClient } from "./_components/client-review";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Reviews | Anaqa",
  description: "View and manage your product reviews.",
};

export default async function ReviewsPage() {
  const session = await requireUserSession("/auth/sign-in");

  const reviews = await db
    .select({
      id: review.id,
      productId: review.productId,
      orderId: review.orderId,
      rating: review.rating,
      title: review.title,
      comment: review.comment,
      isVerifiedPurchase: review.isVerifiedPurchase,
      isApproved: review.isApproved,
      createdAt: review.createdAt,
      updatedAt: review.updatedAt,
      productName: product.name,
      productSlug: product.slug,
      productPrice: product.price,
      productIsActive: product.isActive,
    })
    .from(review)
    .innerJoin(product, eq(review.productId, product.id))
    .where(eq(review.userId, session.user.id))
    .orderBy(desc(review.createdAt));

  const serializedReviews = reviews.map((r) => ({
    id: r.id,
    productId: r.productId,
    orderId: r.orderId,
    rating: r.rating,
    title: r.title,
    comment: r.comment,
    isVerifiedPurchase: r.isVerifiedPurchase,
    isApproved: r.isApproved,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
    productName: r.productName,
    productSlug: r.productSlug,
    productPrice: Number(r.productPrice),
    productIsActive: r.productIsActive,
    imageUrl: null,
    imageAlt: r.productName,
  }));

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">My Reviews</h1>
        <p className="text-muted-foreground mt-1">
          View and manage your product reviews and ratings.
        </p>
      </div>

      <ReviewsClient reviews={serializedReviews} />
    </div>
  );
}
