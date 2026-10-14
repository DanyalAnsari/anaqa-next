import "server-only";

import { unstable_cache } from "next/cache";
import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "@/database";
import { product, collection, category } from "@/database/schemas";
import { getProductsPrimaryImages } from "@/database/data/products";
import { CACHE_TAGS, CACHE_TIMES } from "@/lib/cache/tags";
import {
  serializeStoreProducts,
  serializeStoreCollections,
  serializeStoreCategories,
  type StoreProductDTO,
  type StoreCollectionDTO,
  type StoreCategoryDTO,
} from "./dto";

export async function getFeaturedProducts(limit = 8): Promise<StoreProductDTO[]> {
  return unstable_cache(
    async () => {
      const featured = await db.query.product.findMany({
        columns: {
          id: true,
          name: true,
          slug: true,
          price: true,
          comparePrice: true,
          averageRating: true,
          reviewCount: true,
          totalStock: true,
        },
        where: and(eq(product.isActive, true), eq(product.isFeatured, true)),
        orderBy: desc(product.soldCount),
        limit,
      });

      const productIds = featured.map((p) => p.id);
      const primaryImages = await getProductsPrimaryImages(productIds);
      const imageMap = new Map(
        primaryImages.map((img) => [img.productId, img.filePath]),
      );

      const raw = featured.map((item) => ({
        ...item,
        price: Number(item.price),
        comparePrice: item.comparePrice ? Number(item.comparePrice) : null,
        averageRating: Number(item.averageRating),
        reviewCount: Number(item.reviewCount),
        totalStock: Number(item.totalStock),
        image: {
          filePath: imageMap.get(item.id) ?? "",
          altText: item.name,
        },
      }));

      return serializeStoreProducts(raw);
    },
    ["featured-products", String(limit)],
    {
      tags: [CACHE_TAGS.featuredProducts, CACHE_TAGS.products],
      revalidate: CACHE_TIMES.oneHour,
    },
  )();
}

export async function getFeaturedCollections(limit = 4): Promise<StoreCollectionDTO[]> {
  return unstable_cache(
    async () => {
      const items = await db.query.collection.findMany({
        where: eq(collection.isActive, true),
        orderBy: desc(collection.createdAt),
        limit,
      });

      return serializeStoreCollections(items);
    },
    ["featured-collections", String(limit)],
    {
      tags: [CACHE_TAGS.collections],
      revalidate: CACHE_TIMES.oneHour,
    },
  )();
}

export async function getStoreCategories(): Promise<StoreCategoryDTO[]> {
  return unstable_cache(
    async () => {
      const categories = await db
        .select({
          id: category.id,
          name: category.name,
          slug: category.slug,
          description: category.description,
          isActive: category.isActive,
          sortOrder: category.sortOrder,
          productCount: sql<number>`count(${product.id})::int`,
        })
        .from(category)
        .leftJoin(
          product,
          and(eq(product.categoryId, category.id), eq(product.isActive, true)),
        )
        .where(and(eq(category.isActive, true), eq(category.level, 0)))
        .groupBy(category.id)
        .orderBy(category.sortOrder);

      return serializeStoreCategories(categories);
    },
    ["store-categories"],
    {
      tags: [CACHE_TAGS.categories],
      revalidate: CACHE_TIMES.oneHour,
    },
  )();
}
