"use server";

import { randomUUID } from "crypto";
import { db } from "@/database";
import { product, productVariant } from "@/database/schemas";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/server";
import { isAppError, ValidationError } from "@/lib/errors";
import { slugify } from "@/lib/utils";
import {
  productInputSchema,
  type ProductInput,
} from "../../_lib/validations";
import { revalidateStorefrontCatalog } from "@/lib/cache/revalidate";
import type { ActionResult } from "@/types";

function revalidateProducts() {
  revalidatePath("/admin/products");
  revalidatePath("/admin");
  revalidateStorefrontCatalog();
}

export async function createProduct(
  input: ProductInput,
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdmin();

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

    const id = await db.transaction(async (tx) => {
      const [created] = await tx
        .insert(product)
        .values({
          name: data.name,
          slug: `${slugify(data.name)}-${randomUUID().slice(0, 6)}`,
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
        })
        .returning({ id: product.id });

      if (!created) {
        throw new Error("Failed to insert product record");
      }

      await tx.insert(productVariant).values(
        data.variants.map((variant) => ({
          ...variant,
          productId: created.id,
        })),
      );

      return created.id;
    });

    revalidateProducts();
    return { success: true, data: { id } };
  } catch (error) {
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to create product",
    };
  }
}
