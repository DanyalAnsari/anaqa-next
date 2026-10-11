import "server-only";

import { db } from "@/database";
import { category, product } from "@/database/schemas";
import { eq, asc, count } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import {
  type CategoryItemDTO,
  type CategoryOptionDTO,
  serializeCategoryItems,
  serializeCategoryOptions,
  categorySelectSchema,
} from "./dto";

export async function getCategories(): Promise<CategoryItemDTO[]> {
  const parentCategory = alias(category, "parent_category");
  const rows = await db
    .select({
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description,
      parentCategoryId: category.parentCategoryId,
      parentName: parentCategory.name,
      level: category.level,
      sortOrder: category.sortOrder,
      isActive: category.isActive,
      productCount: count(product.id),
      createdAt: category.createdAt,
    })
    .from(category)
    .leftJoin(parentCategory, eq(parentCategory.id, category.parentCategoryId))
    .leftJoin(product, eq(product.categoryId, category.id))
    .groupBy(category.id, parentCategory.name)
    .orderBy(asc(category.level), asc(category.sortOrder), asc(category.name));

  return serializeCategoryItems(rows);
}

export async function getCategoryOptions(): Promise<CategoryOptionDTO[]> {
  const rows = await db
    .select({ id: category.id, name: category.name, level: category.level })
    .from(category)
    .where(eq(category.isActive, true))
    .orderBy(asc(category.level), asc(category.name));

  return serializeCategoryOptions(rows);
}

export async function getCategoryById(id: string) {
  const [row] = await db
    .select()
    .from(category)
    .where(eq(category.id, id))
    .limit(1);
  return row ? categorySelectSchema.parse(row) : null;
}
