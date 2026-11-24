"use server";

import { db } from "@/database";
import { product, productVariant } from "@/database/schemas";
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
          totalStock: data.variants.reduce(
            (sum, variant) => sum + variant.stock,
            0,
          ),
          isActive: data.isActive,
          isFeatured: data.isFeatured,
          updatedAt: new Date(),
        })
        .where(eq(product.id, validId.data))
        .returning({ id: product.id, slug: product.slug });

      if (!updated) {
        throw new NotFoundError("Product", validId.data);
      }

      const existingVariants = await tx
        .select()
        .from(productVariant)
        .where(eq(productVariant.productId, validId.data));

      const existingBySize = new Map(existingVariants.map((v) => [v.size, v]));
      const newSizes = new Set<string>(data.variants.map((v) => v.size));

      for (const variant of data.variants) {
        const existing = existingBySize.get(variant.size);
        if (existing) {
          await tx
            .update(productVariant)
            .set({
              sku: variant.sku,
              stock: variant.stock,
              variantImages: variant.variantImages,
            })
            .where(eq(productVariant.id, existing.id));
        } else {
          await tx.insert(productVariant).values({
            ...variant,
            productId: validId.data,
          });
        }
      }

      const toRemove = existingVariants.filter((v) => !newSizes.has(v.size));
      if (toRemove.length > 0) {
        for (const rem of toRemove) {
          await tx
            .delete(productVariant)
            .where(eq(productVariant.id, rem.id));
        }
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
