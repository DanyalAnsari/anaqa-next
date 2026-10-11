"use server";

import { db } from "@/database";
import { category } from "@/database/schemas";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth/server";
import { revalidatePath } from "next/cache";
import { uuidSchema } from "@/lib/validations/common";
import { revalidateStorefrontCatalog } from "@/lib/cache/revalidate";
import { isAppError, ValidationError, NotFoundError } from "@/lib/errors";
import { slugify } from "@/lib/utils";
import { categoryMutationSchema, type CategoryInput } from "./validations";
import type { ActionResult } from "@/types";

function revalidateCategories() {
  revalidatePath("/admin/categories");
  revalidatePath("/admin");
  revalidateStorefrontCatalog();
}

export async function createCategory(
  input: CategoryInput,
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdmin();

    const parsed = categoryMutationSchema.safeParse(input);
    if (!parsed.success) {
      throw new ValidationError(
        parsed.error.issues[0]?.message ?? "Invalid category data",
      );
    }
    const data = parsed.data;

    const [created] = await db
      .insert(category)
      .values({
        name: data.name,
        slug: data.slug || slugify(data.name),
        description: data.description ?? null,
        parentCategoryId: data.parentCategoryId ?? null,
        level: data.parentCategoryId ? data.level : 0,
        sortOrder: data.sortOrder,
        isActive: data.isActive,
      })
      .returning({ id: category.id });

    if (!created) {
      throw new Error("Failed to create category");
    }

    revalidateCategories();
    return { success: true, data: { id: created.id } };
  } catch (error) {
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to create category",
    };
  }
}

export async function updateCategory(
  id: string,
  input: CategoryInput,
): Promise<ActionResult> {
  try {
    await requireAdmin();

    const validId = uuidSchema.safeParse(id);
    if (!validId.success) throw new ValidationError("Invalid category ID");

    const parsed = categoryMutationSchema.safeParse(input);
    if (!parsed.success) {
      throw new ValidationError(
        parsed.error.issues[0]?.message ?? "Invalid category data",
      );
    }
    const data = parsed.data;

    const [updated] = await db
      .update(category)
      .set({
        name: data.name,
        slug: data.slug || slugify(data.name),
        description: data.description ?? null,
        parentCategoryId: data.parentCategoryId ?? null,
        level: data.parentCategoryId ? data.level : 0,
        sortOrder: data.sortOrder,
        isActive: data.isActive,
        updatedAt: new Date(),
      })
      .where(eq(category.id, validId.data))
      .returning({ id: category.id });

    if (!updated) {
      throw new NotFoundError("Category", validId.data);
    }

    revalidateCategories();
    return { success: true };
  } catch (error) {
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to update category",
    };
  }
}

export async function toggleCategoryActive(
  id: string,
  isActive: boolean,
): Promise<ActionResult> {
  try {
    await requireAdmin();

    const validId = uuidSchema.safeParse(id);
    if (!validId.success) throw new ValidationError("Invalid category ID");

    await db
      .update(category)
      .set({ isActive, updatedAt: new Date() })
      .where(eq(category.id, validId.data));

    revalidateCategories();
    return { success: true };
  } catch (error) {
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Failed to update category status",
    };
  }
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();

    const validId = uuidSchema.safeParse(id);
    if (!validId.success) throw new ValidationError("Invalid category ID");

    await db.delete(category).where(eq(category.id, validId.data));

    revalidateCategories();
    return { success: true };
  } catch (error) {
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
    return {
      success: false,
      error:
        "Failed to delete category. It may have products or subcategories attached.",
    };
  }
}
