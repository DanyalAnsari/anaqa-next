"use server";

import { db } from "@/database";
import { category } from "@/database/schemas";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth/server";
import { revalidatePath } from "next/cache";
import { uuidSchema } from "@/lib/validations/common";
import { z } from "zod";
import { revalidateStorefrontCatalog } from "@/lib/cache/revalidate";

import { categoryMutationSchema } from "@/lib/validations/catalog";

type Result<T = void> =
  { success: true; data?: T } | { success: false; error: string };

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function createCategory(
  input: z.input<typeof categoryMutationSchema>,
): Promise<Result<{ id: string }>> {
  try {
    await requireAdmin();
    const data = categoryMutationSchema.parse(input);

    const [created] = await db
      .insert(category)
      .values({
        name: data.name,
        slug: data.slug || slugify(data.name),
        description: data.description || null,
        parentCategoryId: data.parentCategoryId || null,
        level: data.parentCategoryId ? data.level : 0,
        sortOrder: data.sortOrder,
        isActive: data.isActive,
      })
      .returning({ id: category.id });

    revalidatePath("/admin/categories");
    revalidateStorefrontCatalog();
    return { success: true, data: { id: created.id } };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Failed to create category",
    };
  }
}

export async function updateCategory(
  id: string,
  input: z.input<typeof categoryMutationSchema>,
): Promise<Result> {
  try {
    await requireAdmin();
    uuidSchema.parse(id);
    const data = categoryMutationSchema.parse(input);

    await db
      .update(category)
      .set({
        name: data.name,
        slug: data.slug,
        description: data.description || null,
        parentCategoryId: data.parentCategoryId || null,
        level: data.parentCategoryId ? data.level : 0,
        sortOrder: data.sortOrder,
        isActive: data.isActive,
        updatedAt: new Date(),
      })
      .where(eq(category.id, id));

    revalidatePath("/admin/categories");
    revalidateStorefrontCatalog();
    return { success: true };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Failed to update category",
    };
  }
}

export async function toggleCategoryActive(
  id: string,
  isActive: boolean,
): Promise<Result> {
  try {
    await requireAdmin();
    uuidSchema.parse(id);
    await db
      .update(category)
      .set({ isActive, updatedAt: new Date() })
      .where(eq(category.id, id));
    revalidatePath("/admin/categories");
    revalidateStorefrontCatalog();
    return { success: true };
  } catch {
    return { success: false, error: "Failed to update category" };
  }
}

export async function deleteCategory(id: string): Promise<Result> {
  try {
    await requireAdmin();
    uuidSchema.parse(id);
    await db.delete(category).where(eq(category.id, id));
    revalidatePath("/admin/categories");
    revalidateStorefrontCatalog();
    return { success: true };
  } catch {
    return {
      success: false,
      error:
        "Failed to delete category. It may have products or subcategories.",
    };
  }
}
