"use server";

import { db } from "@/database";
import { collection } from "@/database/schemas";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth/server";
import { revalidatePath } from "next/cache";
import { uuidSchema } from "@/lib/validations/common";
import { saveOptimizedImage, deletePublicFile } from "@/lib/storage";
import { revalidateStorefrontCatalog } from "@/lib/cache/revalidate";
import { slugify } from "@/lib/utils";
import { isAppError, ValidationError, NotFoundError } from "@/lib/errors";
import { collectionMutationSchema } from "./validations";
import type { ActionResult } from "@/types";

function revalidateCollections() {
  revalidatePath("/admin/collections");
  revalidatePath("/admin");
  revalidatePath("/collections");
  revalidateStorefrontCatalog();
}

function parseCollectionForm(formData: FormData) {
  return collectionMutationSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug") || undefined,
    description: formData.get("description") || undefined,
    isActive: formData.get("isActive") === "true",
    isFeatured: formData.get("isFeatured") === "true",
  });
}

export async function createCollection(
  formData: FormData,
): Promise<ActionResult<{ id: string }>> {
  let uploadedFilePath: string | undefined;

  try {
    await requireAdmin();

    const parsed = parseCollectionForm(formData);
    if (!parsed.success) {
      throw new ValidationError(
        parsed.error.issues[0]?.message ?? "Invalid collection data",
      );
    }
    const data = parsed.data;

    const file = formData.get("image");
    if (!(file instanceof File) || !file.size) {
      throw new ValidationError("Collection image is required");
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const fileBaseName = `${slugify(data.name)}-${Date.now()}`;
    const { url } = await saveOptimizedImage(buffer, "collections", fileBaseName, {
      format: "webp",
      maxWidth: 1600,
      quality: 85,
    });
    uploadedFilePath = url;

    const [created] = await db
      .insert(collection)
      .values({
        name: data.name,
        slug: data.slug || slugify(data.name),
        description: data.description ?? null,
        imageFileId: `${fileBaseName}.webp`,
        imageFilePath: url,
        isActive: data.isActive,
        isFeatured: data.isFeatured,
      })
      .returning({ id: collection.id });

    if (!created) {
      throw new Error("Failed to create collection");
    }

    revalidateCollections();
    return { success: true, data: { id: created.id } };
  } catch (error) {
    if (uploadedFilePath) {
      try {
        await deletePublicFile(uploadedFilePath);
      } catch (err) {
        console.warn(err);
      }
    }
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to create collection",
    };
  }
}

export async function updateCollection(
  id: string,
  formData: FormData,
): Promise<ActionResult> {
  let newUploadedFilePath: string | undefined;

  try {
    await requireAdmin();

    const validId = uuidSchema.safeParse(id);
    if (!validId.success) throw new ValidationError("Invalid collection ID");

    const parsed = parseCollectionForm(formData);
    if (!parsed.success) {
      throw new ValidationError(
        parsed.error.issues[0]?.message ?? "Invalid collection data",
      );
    }
    const data = parsed.data;

    const [existing] = await db
      .select({ imageFilePath: collection.imageFilePath })
      .from(collection)
      .where(eq(collection.id, validId.data))
      .limit(1);

    if (!existing) {
      throw new NotFoundError("Collection", validId.data);
    }

    const updates: Partial<typeof collection.$inferInsert> = {
      name: data.name,
      slug: data.slug || slugify(data.name),
      description: data.description ?? null,
      isActive: data.isActive,
      isFeatured: data.isFeatured,
      updatedAt: new Date(),
    };

    const file = formData.get("image");
    if (file instanceof File && file.size) {
      const buffer = Buffer.from(await file.arrayBuffer());
      const fileBaseName = `${slugify(data.name)}-${Date.now()}`;
      const { url } = await saveOptimizedImage(buffer, "collections", fileBaseName, {
        format: "webp",
        maxWidth: 1600,
        quality: 85,
      });
      newUploadedFilePath = url;

      updates.imageFileId = `${fileBaseName}.webp`;
      updates.imageFilePath = url;
    }

    await db.update(collection).set(updates).where(eq(collection.id, validId.data));

    if (newUploadedFilePath && existing.imageFilePath) {
      try {
        await deletePublicFile(existing.imageFilePath);
      } catch (err) {
        console.warn(err);
      }
    }

    revalidateCollections();
    return { success: true };
  } catch (error) {
    if (newUploadedFilePath) {
      try {
        await deletePublicFile(newUploadedFilePath);
      } catch (err) {
        console.warn(err);
      }
    }
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to update collection",
    };
  }
}

export async function toggleCollectionActive(
  id: string,
  isActive: boolean,
): Promise<ActionResult> {
  try {
    await requireAdmin();

    const validId = uuidSchema.safeParse(id);
    if (!validId.success) throw new ValidationError("Invalid collection ID");

    await db
      .update(collection)
      .set({ isActive, updatedAt: new Date() })
      .where(eq(collection.id, validId.data));

    revalidateCollections();
    return { success: true };
  } catch (error) {
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to update collection status",
    };
  }
}

export async function deleteCollection(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();

    const validId = uuidSchema.safeParse(id);
    if (!validId.success) throw new ValidationError("Invalid collection ID");

    const [existing] = await db
      .select({ imageFilePath: collection.imageFilePath })
      .from(collection)
      .where(eq(collection.id, validId.data))
      .limit(1);

    if (!existing) {
      throw new NotFoundError("Collection", validId.data);
    }

    await db.delete(collection).where(eq(collection.id, validId.data));

    if (existing.imageFilePath) {
      try {
        await deletePublicFile(existing.imageFilePath);
      } catch (err) {
        console.warn(err);
      }
    }

    revalidateCollections();
    return { success: true };
  } catch (error) {
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
    return {
      success: false,
      error: "Failed to delete collection. It may be linked to products.",
    };
  }
}
