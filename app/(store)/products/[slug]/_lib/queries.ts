import "server-only";

import { cache } from "react";
import { unstable_cache } from "next/cache";
import { and, desc, eq, ne, sql } from "drizzle-orm";
import { db } from "@/database";
import { product, review, user } from "@/database/schemas";
import { getProductsPrimaryImages } from "@/database/data/products";
import { CACHE_TAGS, CACHE_TIMES } from "@/lib/cache/tags";
import {
  serializeProductDetail,
  type ProductDetailDTO,
  type ProductReviewDTO,
} from "./dto";
import type { StoreProductDTO } from "@/app/(store)/_lib/dto";

export const getProductBySlug = cache(async (slug: string): Promise<ProductDetailDTO | null> => {
  return unstable_cache(
    async () => {
      const found = await db.query.product.findFirst({
        where: and(eq(product.slug, slug), eq(product.isActive, true)),
        columns: {
          id: true,
          name: true,
          slug: true,
          description: true,
          shortDescription: true,
          price: true,
          comparePrice: true,
          categoryId: true,
          tags: true,
          gender: true,
          totalStock: true,
          averageRating: true,
          reviewCount: true,
          isActive: true,
        },
        with: {
          category: {
            columns: { name: true, slug: true },
          },
          variants: {
            columns: {
              id: true,
              size: true,
              stock: true,
              sku: true,
              isPrimary: true,
              variantImages: true,
            },
          },
        },
      });

      if (!found) return null;
      return serializeProductDetail(found);
    },
    ["product-detail", slug],
    {
      tags: [CACHE_TAGS.product(slug), CACHE_TAGS.products],
      revalidate: CACHE_TIMES.oneHour,
    },
  )();
});

export async function getProductReviews(productId: string): Promise<{
  reviews: (ProductReviewDTO & { createdAtIso: string })[];
  totalReviews: number;
  averageRating: number;
}> {
  return unstable_cache(
    async () => {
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
            userAvatar: user.image,
          })
          .from(review)
          .innerJoin(user, eq(review.userId, user.id))
          .where(and(eq(review.productId, productId), eq(review.isApproved, true)))
          .orderBy(desc(review.createdAt))
          .limit(10),

        db
          .select({
            total: sql<number>`count(*)::int`,
            avg: sql<number>`coalesce(avg(${review.rating}), 0)`,
          })
          .from(review)
          .where(and(eq(review.productId, productId), eq(review.isApproved, true))),
      ]);

      const stats = statsRows[0] ?? { total: 0, avg: 0 };

      const formattedReviews = reviewRows.map((r) => ({
        ...r,
        createdAtIso: r.createdAt.toISOString(),
      }));

      return {
        reviews: formattedReviews,
        totalReviews: stats.total,
        averageRating: Number(stats.avg),
      };
    },
    ["product-reviews", productId],
    {
      tags: [CACHE_TAGS.productReviews(productId)],
      revalidate: CACHE_TIMES.short,
    },
  )();
}

export async function getRelatedProducts(
  productId: string,
  categoryId?: string | null,
  limit = 4,
): Promise<StoreProductDTO[]> {
  if (!categoryId) return [];

  return unstable_cache(
    async () => {
      const related = await db
        .select({
          id: product.id,
          name: product.name,
          slug: product.slug,
          price: product.price,
          comparePrice: product.comparePrice,
          averageRating: product.averageRating,
          reviewCount: product.reviewCount,
          totalStock: product.totalStock,
        })
        .from(product)
        .where(
          and(
            eq(product.isActive, true),
            eq(product.categoryId, categoryId),
            ne(product.id, productId),
          ),
        )
        .orderBy(desc(product.soldCount))
        .limit(limit);

      const productIds = related.map((p) => p.id);
      const primaryImages = await getProductsPrimaryImages(productIds);
      const imageMap = new Map(
        primaryImages.map((img) => [img.productId, img.filePath]),
      );

      return related.map((p) => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        price: Number(p.price),
        comparePrice: p.comparePrice ? Number(p.comparePrice) : null,
        averageRating: Number(p.averageRating),
        reviewCount: p.reviewCount,
        totalStock: p.totalStock,
        image: {
          filePath: imageMap.get(p.id) ?? "",
          altText: p.name,
        },
      }));
    },
    ["related-products", productId, categoryId, String(limit)],
    {
      tags: [CACHE_TAGS.products],
      revalidate: CACHE_TIMES.oneHour,
    },
  )();
}
