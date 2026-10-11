import "server-only";

import { and, desc, eq, inArray, SQL } from "drizzle-orm";
import { db } from "..";
import { product, productVariant } from "../schemas";
import { cache } from "react";

export const getProductsPrimaryImages = async (productIds: string[]) => {
  if (!productIds.length) return [];

  const variants = await db
    .select({
      productId: productVariant.productId,
      isPrimary: productVariant.isPrimary,
      variantImages: productVariant.variantImages,
    })
    .from(productVariant)
    .where(inArray(productVariant.productId, productIds));

  const productVariantsMap = new Map<string, typeof variants>();
  for (const v of variants) {
    const list = productVariantsMap.get(v.productId) ?? [];
    list.push(v);
    productVariantsMap.set(v.productId, list);
  }

  const results: Array<{
    productId: string;
    filePath: string;
    altText: string | null;
  }> = [];

  for (const [productId, pVariants] of productVariantsMap.entries()) {
    const baseVariant = pVariants.find((v) => v.isPrimary) ?? pVariants[0];
    if (!baseVariant || !baseVariant.variantImages?.length) {
      continue;
    }

    const primaryImage =
      baseVariant.variantImages.find((img) => img.primary) ??
      baseVariant.variantImages[0];

    if (primaryImage?.image_path) {
      results.push({
        productId,
        filePath: primaryImage.image_path,
        altText: null,
      });
    }
  }

  return results;
};

export async function getTopSellingProducts(limit = 5) {
  const featuredProducts = await db
    .select({
      id: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      comparePrice: product.comparePrice,
      averageRating: product.averageRating,
      reviewCount: product.reviewCount,
      totalStock: product.totalStock,
      isActive: product.isActive,
    })
    .from(product)
    .where(and(eq(product.isActive, true), eq(product.isFeatured, true)))
    .orderBy(desc(product.soldCount))
    .limit(limit);

  const productIds = featuredProducts.map((p) => p.id);
  const primaryImages = await getProductsPrimaryImages(productIds);
  const imageMap = new Map(
    primaryImages.map((img) => [img.productId, img.filePath]),
  );

  const topSellingProducts = featuredProducts.map((p) => {
    return {
      id: p.id,
      name: p.name,
      slug: p.slug,
      price: Number(p.price),
      comparePrice: p.comparePrice ? Number(p.comparePrice) : null,
      totalStock: p.totalStock,
      isActive: p.isActive,
      reviewCount: Number(p.reviewCount),
      averageRating: Number(p.averageRating),
      imageFilePath: imageMap.get(p.id) ?? null,
      imageAlt: p.name!,
    };
  });

  return topSellingProducts;
}

export const getProducts = async (
  conditions: SQL<unknown>[],
  orderBy: SQL<unknown>,
  limit: number,
  offset: number,
) =>
  await db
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
    .where(and(...conditions))
    .orderBy(orderBy)
    .limit(limit)
    .offset(offset);

export const getProductBySlug = cache((slug: string) => {
  return db.query.product.findFirst({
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
});
