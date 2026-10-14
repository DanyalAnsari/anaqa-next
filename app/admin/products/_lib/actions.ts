"use server";

import { db } from "@/database";
import { product } from "@/database/schemas";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/server";
import { uuidSchema } from "@/lib/validations/common";
import { isAppError, ValidationError } from "@/lib/errors";
import { revalidateStorefrontCatalog } from "@/lib/cache/revalidate";
import type { ActionResult } from "@/types";

function revalidateProducts(id?: string) {
  revalidatePath("/admin/products");
  revalidatePath("/admin");
  revalidateStorefrontCatalog();
  if (id) revalidatePath(`/admin/products/${id}/edit`);
}

export async function toggleProductActive(
  id: string,
  isActive: boolean,
): Promise<ActionResult> {
  try {
    await requireAdmin();

    const validId = uuidSchema.safeParse(id);
    if (!validId.success) throw new ValidationError("Invalid product ID");

    await db
      .update(product)
      .set({ isActive, updatedAt: new Date() })
      .where(eq(product.id, validId.data));

    revalidateProducts(validId.data);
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
          : "Failed to update product status",
    };
  }
}

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
];

export async function uploadProductImage(
  formData: FormData,
): Promise<ActionResult<{ url: string }>> {
  try {
    await requireAdmin();

    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) {
      throw new ValidationError("No image file provided");
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      throw new ValidationError("Image file exceeds the 5MB size limit");
    }

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      throw new ValidationError(
        "Invalid file format. Allowed formats: JPEG, PNG, WebP, AVIF",
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const fileNameBase = `prod_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`;

    const { saveOptimizedImage } = await import("@/lib/storage");
    const { url } = await saveOptimizedImage(buffer, "products", fileNameBase, {
      maxWidth: 1600,
      quality: 82,
      format: "webp",
    });

    return { success: true, data: { url } };
  } catch (error) {
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to upload image",
    };
  }
}
