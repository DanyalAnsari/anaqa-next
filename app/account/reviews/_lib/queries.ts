import "server-only";

import { db } from "@/database";
import { review } from "@/database/schemas";
import { eq, and, desc } from "drizzle-orm";
import { serializeReviews, type UserReviewDTO } from "./dto";

export async function getUserReviews(userId: string): Promise<UserReviewDTO[]> {
  const reviews = await db.query.review.findMany({
    where: eq(review.userId, userId),
    orderBy: desc(review.createdAt),
    with: {
      product: {
        columns: {
          name: true,
          slug: true,
          price: true,
          isActive: true,
        },
        with: {
          variants: {
            where: (variant, { eq: eqOp }) => eqOp(variant.isPrimary, true),
            columns: { variantImages: true },
            limit: 1,
          },
        },
      },
    },
  });

  const rawReviews = reviews.map((r) => {
    const primaryVariant = r.product.variants[0];
    const primaryImage =
      primaryVariant?.variantImages.find((img) => img.primary) ??
      primaryVariant?.variantImages[0];

    return {
      id: r.id,
      userId: r.userId,
      productId: r.productId,
      orderId: r.orderId,
      rating: r.rating,
      title: r.title,
      comment: r.comment,
      isVerifiedPurchase: r.isVerifiedPurchase,
      isApproved: r.isApproved,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
      productName: r.product.name,
      productSlug: r.product.slug,
      productPrice: r.product.price,
      productIsActive: r.product.isActive,
      imageUrl: primaryImage?.image_path ?? null,
      imageAlt: r.product.name,
    };
  });

  return serializeReviews(rawReviews);
}

export async function getReviewById(
  reviewId: string,
  userId: string,
): Promise<{ id: string; productId: string; productSlug: string } | null> {
  const existing = await db.query.review.findFirst({
    where: and(eq(review.id, reviewId), eq(review.userId, userId)),
    with: {
      product: {
        columns: {
          slug: true,
        },
      },
    },
  });

  if (!existing) return null;

  return {
    id: existing.id,
    productId: existing.productId,
    productSlug: existing.product.slug,
  };
}
