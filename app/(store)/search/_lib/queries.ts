import "server-only";

import { unstable_cache } from "next/cache";
import { and, asc, eq, sql } from "drizzle-orm";
import { db } from "@/database";
import { category, product } from "@/database/schemas";
import { CACHE_TAGS, CACHE_TIMES } from "@/lib/cache/tags";
import {
  serializeSearchCategories,
  serializeSearchProducts,
  type SearchCategoryDTO,
} from "./dto";
import type { StoreProductDTO } from "@/app/(store)/_lib/dto";

export async function getSearchCategories(limit = 8): Promise<SearchCategoryDTO[]> {
  return unstable_cache(
    async () => {
      const categories = await db
        .select({ id: category.id, name: category.name, slug: category.slug })
        .from(category)
        .where(and(eq(category.isActive, true), eq(category.level, 0)))
        .orderBy(asc(category.sortOrder))
        .limit(limit);

      return serializeSearchCategories(categories);
    },
    ["search-categories", String(limit)],
    {
      tags: [CACHE_TAGS.searchCategories, CACHE_TAGS.categories],
      revalidate: CACHE_TIMES.oneHour,
    },
  )();
}

export async function searchStoreProducts(
  query: string,
  limit = 20,
): Promise<StoreProductDTO[]> {
  const cleanQuery = query.trim();
  if (!cleanQuery) return [];

  return unstable_cache(
    async () => {
      const searchResults = await db
        .select({
          id: product.id,
          name: product.name,
          slug: product.slug,
          price: product.price,
          comparePrice: product.comparePrice,
          thumbnail: product.thumbnail,
          averageRating: product.averageRating,
          reviewCount: product.reviewCount,
          totalStock: product.totalStock,
        })
        .from(product)
        .where(
          and(
            eq(product.isActive, true),
            sql`(
              ${product.name} ILIKE ${"%" + cleanQuery + "%"} OR
              ${product.description} ILIKE ${"%" + cleanQuery + "%"} OR
              ${product.shortDescription} ILIKE ${"%" + cleanQuery + "%"} OR
              EXISTS (
                SELECT 1 FROM unnest(${product.tags}) AS t
                WHERE t ILIKE ${"%" + cleanQuery + "%"}
              )
            )`,
          ),
        )
        .limit(limit);

      const raw = searchResults.map((p) => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        price: Number(p.price),
        comparePrice: p.comparePrice ? Number(p.comparePrice) : null,
        averageRating: Number(p.averageRating),
        reviewCount: p.reviewCount,
        totalStock: p.totalStock,
        image: {
          filePath: p.thumbnail,
          altText: p.name,
        },
      }));

      return serializeSearchProducts(raw);
    },
    ["search-store-products", cleanQuery.toLowerCase(), String(limit)],
    {
      tags: [CACHE_TAGS.products],
      revalidate: CACHE_TIMES.short,
    },
  )();
}
