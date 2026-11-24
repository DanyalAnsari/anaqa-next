import "server-only";

import { db } from "@/database";
import { product, productVariant, category } from "@/database/schemas";
import { eq, and, desc, asc, gte, lte, gt, sql, inArray, type SQL } from "drizzle-orm";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { CACHE_TAGS, CACHE_TIMES } from "@/lib/cache/tags";
import type { ShopFilters } from "./params";

const getCategoryBySlug = async (slug: string) =>
  await db
    .select({ id: category.id, name: category.name })
    .from(category)
    .where(and(eq(category.slug, slug), eq(category.isActive, true)))
    .limit(1);

const productSearchSql = (searchQuery: string) => sql`(
  ${product.name} ILIKE ${"%" + searchQuery + "%"} OR
  ${product.description} ILIKE ${"%" + searchQuery + "%"} OR
  ${product.shortDescription} ILIKE ${"%" + searchQuery + "%"}
)`;

const getProducts = async (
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
      thumbnail: product.thumbnail,
      averageRating: product.averageRating,
      reviewCount: product.reviewCount,
      totalStock: product.totalStock,
    })
    .from(product)
    .where(and(...conditions))
    .orderBy(orderBy)
    .limit(limit)
    .offset(offset);

const PAGE_SIZE = 12;

export interface SerializedProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  comparePrice: number | null;
  averageRating: number;
  reviewCount: number;
  totalStock: number;
  image: { filePath: string; altText: string };
}

export async function getFilteredProducts(filters: ShopFilters) {
  const {
    page = 1,
    sort = "newest",
    minPrice,
    maxPrice,
    sizes = [],
    inStock: inStockOnly = false,
    onSale: onSaleOnly = false,
    search: searchQuery,
    category: categorySlug,
    gender,
  } = filters;

  const currentPage = Math.max(1, page);

  // Resolve category
  let categoryId: string | undefined;
  let categoryName: string | undefined;

  if (categorySlug) {
    const [cat] = await getCategoryBySlug(categorySlug);
    if (cat) {
      categoryId = cat.id;
      categoryName = cat.name;
    } else {
      // Specified unknown category slug should match no products
      categoryId = "00000000-0000-0000-0000-000000000000";
    }
  }

  // Build conditions
  const conditions = [eq(product.isActive, true)];

  if (categoryId) {
    conditions.push(eq(product.categoryId, categoryId));
  }
  if (gender) conditions.push(eq(product.gender, gender));

  if (minPrice !== undefined) {
    conditions.push(gte(product.price, String(minPrice)));
  }

  if (maxPrice !== undefined) {
    conditions.push(lte(product.price, String(maxPrice)));
  }

  if (inStockOnly) conditions.push(gt(product.totalStock, 0));

  if (onSaleOnly)
    conditions.push(
      sql`${product.comparePrice} IS NOT NULL AND ${product.comparePrice} > ${product.price}`,
    );

  if (searchQuery) conditions.push(productSearchSql(searchQuery.trim()));

  // Size filter
  if (sizes.length > 0) {
    const sizeResults = await db
      .selectDistinct({ productId: productVariant.productId })
      .from(productVariant)
      .where(
        and(inArray(productVariant.size, sizes), gt(productVariant.stock, 0)),
      );

    const matchedIds = sizeResults.map((r) => r.productId);

    if (matchedIds.length === 0) {
      // No products match - return empty
      return {
        products: [] as SerializedProduct[],
        pagination: {
          page: currentPage,
          totalPages: 1,
          total: 0,
          limit: PAGE_SIZE,
        },
        categoryName,
      };
    }
    conditions.push(inArray(product.id, matchedIds));
  }

  // Sort
  const orderByClause = (() => {
    switch (sort) {
      case "price-asc":
        return asc(product.price);
      case "price-desc":
        return desc(product.price);
      case "popular":
        return desc(product.soldCount);
      case "rating":
        return desc(product.averageRating);
      case "name":
        return asc(product.name);
      default:
        return desc(product.createdAt);
    }
  })();

  // Count
  const [{ count: totalCount }] = await db
    .select({ count: sql<number>`COUNT(*)::int` })
    .from(product)
    .where(and(...conditions));

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const offset = (safePage - 1) * PAGE_SIZE;

  // Query products
  const products = await getProducts(
    conditions,
    orderByClause,
    PAGE_SIZE,
    offset,
  );

  const serialized: SerializedProduct[] = products.map((p) => {
    return {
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
    };
  });

  return {
    products: serialized,
    pagination: {
      page: safePage,
      totalPages,
      total: totalCount,
      limit: PAGE_SIZE,
    },
    categoryName,
  };
}

export const getFilterOptions = cache(async () => {
  return unstable_cache(
    async () => {
      const [categories, availableSizes] = await Promise.all([
        db
          .select({ id: category.id, name: category.name, slug: category.slug })
          .from(category)
          .where(and(eq(category.isActive, true), eq(category.level, 0)))
          .orderBy(asc(category.sortOrder)),

        db
          .selectDistinct({ size: productVariant.size })
          .from(productVariant)
          .innerJoin(product, eq(productVariant.productId, product.id))
          .where(eq(product.isActive, true)),
      ]);

      const sizeOrder = ["XS", "S", "M", "L", "XL", "XXL"];
      const sizes = availableSizes
        .map((s) => s.size)
        .sort((a, b) => {
          const ai = sizeOrder.indexOf(a);
          const bi = sizeOrder.indexOf(b);
          if (ai === -1 && bi === -1) return a.localeCompare(b);
          if (ai === -1) return 1;
          if (bi === -1) return -1;
          return ai - bi;
        });

      return { categories, sizes };
    },
    ["shop-filter-options"],
    {
      tags: [CACHE_TAGS.shopFilters, CACHE_TAGS.categories, CACHE_TAGS.products],
      revalidate: CACHE_TIMES.oneHour,
    },
  )();
});

