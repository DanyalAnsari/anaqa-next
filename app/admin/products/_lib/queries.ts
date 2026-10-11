import "server-only";

import { db } from "@/database";
import { product } from "@/database/schemas";
import { and, eq, ilike, count, sql } from "drizzle-orm";
import {
  type ProductDetailDTO,
  type CategoryOptionDTO,
  type ProductStatsDTO,
  type ProductsFilters,
  type ProductsResultDTO,
  serializeProductList,
  serializeProductDetail,
  serializeProductStats,
  serializeCategoryOptions,
} from "./dto";

export async function getProducts(
  filters: ProductsFilters = {},
): Promise<ProductsResultDTO> {
  const { search = "", status = "all", page = 1, pageSize = 10 } = filters;
  const conditions = [];
  if (search) conditions.push(ilike(product.name, `%${search}%`));
  if (status === "active") conditions.push(eq(product.isActive, true));
  if (status === "inactive") conditions.push(eq(product.isActive, false));
  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [{ total }] = await db
    .select({ total: count() })
    .from(product)
    .where(whereClause);

  const products = await db.query.product.findMany({
    where: whereClause,
    orderBy: (p, { desc }) => [desc(p.createdAt)],
    limit: pageSize,
    offset: (page - 1) * pageSize,
    columns: {
      id: true,
      name: true,
      slug: true,
      price: true,
      comparePrice: true,
      totalStock: true,
      isActive: true,
      isFeatured: true,
      soldCount: true,
      createdAt: true,
    },
    with: {
      category: {
        columns: {
          name: true,
        },
      },
      variants: {
        columns: {
          id: true,
          isPrimary: true,
          variantImages: true,
        },
      },
    },
  });

  const rawProducts = products.map((p) => {
    const baseVariant = p.variants.find((v) => v.isPrimary) ?? p.variants[0];
    const primaryImg =
      baseVariant?.variantImages?.find((img) => img.primary) ??
      baseVariant?.variantImages?.[0];

    return {
      id: p.id,
      name: p.name,
      slug: p.slug,
      price: p.price,
      comparePrice: p.comparePrice,
      categoryName: p.category?.name ?? "Uncategorized",
      totalStock: p.totalStock,
      isActive: p.isActive,
      isFeatured: p.isFeatured,
      soldCount: p.soldCount,
      primaryImage: primaryImg?.image_path ?? null,
      createdAt: p.createdAt,
    };
  });

  return {
    products: serializeProductList(rawProducts),
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

export async function getProductById(
  id: string,
): Promise<ProductDetailDTO | null> {
  const p = await db.query.product.findFirst({
    where: (prod, { eq }) => eq(prod.id, id),
    with: {
      variants: true,
    },
  });

  if (!p) return null;

  return serializeProductDetail({
    id: p.id,
    name: p.name,
    slug: p.slug,
    description: p.description,
    shortDescription: p.shortDescription,
    price: p.price,
    comparePrice: p.comparePrice,
    categoryId: p.categoryId,
    collectionId: p.collectionId,
    tags: p.tags,
    gender: p.gender,
    isActive: p.isActive,
    isFeatured: p.isFeatured,
    images: [],
    variants: p.variants.map((v) => ({
      id: v.id,
      size: v.size,
      stock: v.stock,
      sku: v.sku,
      isPrimary: v.isPrimary,
      variantImages: v.variantImages ?? [],
    })),
  });
}

export async function getCategories(): Promise<CategoryOptionDTO[]> {
  const categories = await db.query.category.findMany({
    where: (cat, { eq }) => eq(cat.isActive, true),
    orderBy: (cat, { asc }) => [asc(cat.name)],
    columns: {
      id: true,
      name: true,
      slug: true,
    },
  });

  return serializeCategoryOptions(categories);
}

export async function getProductStats(): Promise<ProductStatsDTO> {
  const [stats] = await db
    .select({
      total: count(),
      active: sql<number>`COUNT(CASE WHEN ${product.isActive} = true THEN 1 END)`,
      lowStock: sql<number>`COUNT(CASE WHEN ${product.totalStock} <= 10 THEN 1 END)`,
      featured: sql<number>`COUNT(CASE WHEN ${product.isFeatured} = true THEN 1 END)`,
    })
    .from(product);

  return serializeProductStats({
    total: stats.total,
    active: stats.active,
    lowStock: stats.lowStock,
    featured: stats.featured,
  });
}
