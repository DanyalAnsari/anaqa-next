"use server";

import { randomUUID } from "crypto";
import { db } from "@/database";
import { product, productVariant } from "@/database/schemas";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/server";
import { uuidSchema } from "@/lib/validations/common";
import { z } from "zod";

import { productMutationSchema } from "@/lib/validations/catalog";
type Result<T = void> =
  { success: true; data?: T } | { success: false; error: string };
const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
const invalidate = (id?: string) => {
  revalidatePath("/admin/products");
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/shop");
  if (id) revalidatePath(`/admin/products/${id}/edit`);
};

export async function createProduct(
  input: z.input<typeof productMutationSchema>,
): Promise<Result<{ id: string }>> {
  try {
    await requireAdmin();
    const data = productMutationSchema.parse(input);
    const id = await db.transaction(async (tx) => {
      const [created] = await tx
        .insert(product)
        .values({
          name: data.name,
          slug: `${slugify(data.name)}-${randomUUID().slice(0, 6)}`,
          description: data.description || null,
          shortDescription: data.shortDescription || null,
          price: data.price.toString(),
          comparePrice: data.comparePrice?.toString() || null,
          categoryId: data.categoryId,
          collectionId: data.collectionId || null,
          tags: data.tags,
          gender: data.gender,
          totalStock: data.variants.reduce(
            (sum, variant) => sum + variant.stock,
            0,
          ),
          isActive: data.isActive,
          isFeatured: data.isFeatured,
        })
        .returning({ id: product.id });
      await tx
        .insert(productVariant)
        .values(
          data.variants.map((variant) => ({
            ...variant,
            productId: created.id,
          })),
        );
      return created.id;
    });
    invalidate();
    return { success: true, data: { id } };
  } catch (error) {
    console.error("Create product error:", error);
    return { success: false, error: "Failed to create product" };
  }
}

export async function updateProduct(
  id: string,
  input: z.input<typeof productMutationSchema>,
): Promise<Result> {
  try {
    await requireAdmin();
    uuidSchema.parse(id);
    const data = productMutationSchema.parse(input);
    await db.transaction(async (tx) => {
      await tx
        .update(product)
        .set({
          name: data.name,
          description: data.description || null,
          shortDescription: data.shortDescription || null,
          price: data.price.toString(),
          comparePrice: data.comparePrice?.toString() || null,
          categoryId: data.categoryId,
          collectionId: data.collectionId || null,
          tags: data.tags,
          gender: data.gender,
          totalStock: data.variants.reduce(
            (sum, variant) => sum + variant.stock,
            0,
          ),
          isActive: data.isActive,
          isFeatured: data.isFeatured,
          updatedAt: new Date(),
        })
        .where(eq(product.id, id));
      await tx.delete(productVariant).where(eq(productVariant.productId, id));
      await tx
        .insert(productVariant)
        .values(
          data.variants.map((variant) => ({ ...variant, productId: id })),
        );
    });
    invalidate(id);
    return { success: true };
  } catch (error) {
    console.error("Update product error:", error);
    return { success: false, error: "Failed to update product" };
  }
}

export async function toggleProductActive(
  id: string,
  isActive: boolean,
): Promise<Result> {
  try {
    await requireAdmin();
    uuidSchema.parse(id);
    z.boolean().parse(isActive);
    await db
      .update(product)
      .set({ isActive, updatedAt: new Date() })
      .where(eq(product.id, id));
    invalidate(id);
    return { success: true };
  } catch {
    return { success: false, error: "Failed to update product" };
  }
}
