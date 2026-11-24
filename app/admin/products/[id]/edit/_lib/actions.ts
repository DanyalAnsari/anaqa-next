"use server";

import { db } from "@/database";
import { product } from "@/database/schemas";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/server";
import { uuidSchema } from "@/lib/validations/common";
import { isAppError, ValidationError, NotFoundError } from "@/lib/errors";
import {
  productInputSchema,
  type ProductInput,
} from "../../../_lib/validations";
import { revalidateStorefrontCatalog, revalidateProduct } from "@/lib/cache/revalidate";
import { saveVariants } from "./variants";
import type { ActionResult } from "@/types";

function revalidateProducts(id: string, slug?: string) {
  revalidatePath("/admin/products");
  revalidatePath("/admin");
  revalidatePath(`/admin/products/${id}/edit`);
  revalidateStorefrontCatalog();
  if (slug) {
    revalidateProduct(slug, id);
  }
}

export async function updateProduct(
  id: string,
  input: ProductInput,
): Promise<ActionResult> {
  try {
    await requireAdmin();

    const validId = uuidSchema.safeParse(id);
    if (!validId.success) throw new ValidationError("Invalid product ID");

    const parsed = productInputSchema.safeParse(input);
    if (!parsed.success) {
      throw new ValidationError(
        parsed.error.issues[0]?.message ?? "Invalid product input",
      );
    }
    const data = parsed.data;

    const thumbnail =
      data.variants.flatMap((v) => v.variantImages).find((img) => img.primary)?.image_path ??
      data.variants[0]?.variantImages?.[0]?.image_path ??
      "";

    const updatedSlug = await db.transaction(async (tx) => {
      const [found] = await tx
        .select({ id: product.id })
        .from(product)
        .where(eq(product.id, validId.data))
        .limit(1);
      if (!found) {
        throw new NotFoundError("Product", validId.data);
      }

      const totalStock = await saveVariants(
        tx,
        validId.data,
        data.variants,
        data.loadedStock,
      );

      const [updated] = await tx
        .update(product)
        .set({
          name: data.name,
          description: data.description ?? null,
          shortDescription: data.shortDescription ?? null,
          price: data.price.toString(),
          comparePrice: data.comparePrice?.toString() ?? null,
          thumbnail,
          categoryId: data.categoryId,
          collectionId: data.collectionId ?? null,
          tags: data.tags,
          gender: data.gender,
          totalStock,
          isActive: data.isActive,
          isFeatured: data.isFeatured,
          updatedAt: new Date(),
        })
        .where(eq(product.id, validId.data))
        .returning({ id: product.id, slug: product.slug });

      if (!updated) {
        throw new NotFoundError("Product", validId.data);
      }

      return updated.slug;
    });

    revalidateProducts(validId.data, updatedSlug);
    return { success: true };
  } catch (error) {
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to update product",
    };
  }
}
