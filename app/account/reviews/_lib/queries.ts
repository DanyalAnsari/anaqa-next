import "server-only";

import { db } from "@/database";
import { review } from "@/database/schemas";
import { eq, and, desc } from "drizzle-orm";
import {
  serializeReviews,
  serializeRecentReviews,
  type UserReviewDTO,
  type RecentReviewDTO,
} from "./dto";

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

export { type RecentReviewDTO } from "./dto";

export async function getRecentReviews(
  userId: string,
  limit = 3,
): Promise<RecentReviewDTO[]> {
  const reviews = await db.query.review.findMany({
    where: (review, { eq }) => eq(review.userId, userId),
    orderBy: (review, { desc }) => [desc(review.createdAt)],
    limit,
    columns: {
      id: true,
      rating: true,
      title: true,
      comment: true,
      isApproved: true,
      isVerifiedPurchase: true,
      createdAt: true,
    },
    with: {
      product: {
        columns: {
          name: true,
          slug: true,
        },
      },
    },
  });

  const rawReviews = reviews.map((r) => ({
    id: r.id,
    rating: r.rating,
    title: r.title,
    comment: r.comment,
    isApproved: r.isApproved,
    isVerifiedPurchase: r.isVerifiedPurchase,
    createdAt: r.createdAt,
    productName: r.product.name,
    productSlug: r.product.slug,
  }));

  return serializeRecentReviews(rawReviews);
}
