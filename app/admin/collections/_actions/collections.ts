"use server";

import { db } from "@/database";
import { collection } from "@/database/schemas";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/server";
import { uuidSchema } from "@/lib/validations/common";
import { collectionMutationSchema } from "@/lib/validations/catalog";
import { savePublicFile, deletePublicFile } from "@/lib/storage";
import { z } from "zod";

type Result<T = void> =
  { success: true; data?: T } | { success: false; error: string };

const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const invalidate = () => {
  revalidatePath("/admin/collections");
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/collections");
};

const readForm = (formData: FormData) =>
  collectionMutationSchema.parse({
    name: formData.get("name"),
    slug: formData.get("slug") || undefined,
    description: formData.get("description") || undefined,
    isActive: formData.get("isActive") === "true",
    isFeatured: formData.get("isFeatured") === "true",
  });

export async function createCollection(
  formData: FormData,
): Promise<Result<{ id: string }>> {
  let uploadedFilePath: string | undefined;
  try {
    await requireAdmin();
    const data = readForm(formData);
    const file = formData.get("image");
    if (!(file instanceof File) || !file.size) {
      return { success: false, error: "Image is required" };
    }

    const fileExt = file.name.split(".").pop() || "jpg";
    const fileName = `${globalThis.crypto.randomUUID()}.${fileExt}`;
    const buffer = Buffer.from(await file.arrayBuffer());
    const { url } = await savePublicFile(buffer, "collections", fileName);
    uploadedFilePath = url;

    const [created] = await db
      .insert(collection)
      .values({
        name: data.name,
        slug: data.slug || slugify(data.name),
        description: data.description || null,
        imageFileId: fileName,
        imageFilePath: url,
        isActive: data.isActive,
        isFeatured: data.isFeatured,
      })
      .returning({ id: collection.id });

    invalidate();
    return { success: true, data: { id: created.id } };
  } catch (error) {
    if (uploadedFilePath) {
      await deletePublicFile(uploadedFilePath).catch(console.warn);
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
): Promise<Result> {
  try {
    await requireAdmin();
    uuidSchema.parse(id);
    const data = readForm(formData);
    const file = formData.get("image");

    const updates: Partial<typeof collection.$inferInsert> = {
      name: data.name,
      slug: data.slug || slugify(data.name),
      description: data.description || null,
      isActive: data.isActive,
      isFeatured: data.isFeatured,
      updatedAt: new Date(),
    };

    if (file instanceof File && file.size) {
      const [existing] = await db
        .select({ imageFilePath: collection.imageFilePath })
        .from(collection)
        .where(eq(collection.id, id));

      const fileExt = file.name.split(".").pop() || "jpg";
      const fileName = `${id}-${Date.now()}.${fileExt}`;
      const buffer = Buffer.from(await file.arrayBuffer());
      const { url } = await savePublicFile(buffer, "collections", fileName);

      updates.imageFileId = fileName;
      updates.imageFilePath = url;

      if (existing?.imageFilePath) {
        await deletePublicFile(existing.imageFilePath).catch(console.warn);
      }
    }

    await db.update(collection).set(updates).where(eq(collection.id, id));
    invalidate();
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to update collection",
    };
  }
}

export async function deleteCollection(id: string): Promise<Result> {
  try {
    await requireAdmin();
    uuidSchema.parse(id);

    const [existing] = await db
      .select({ imageFilePath: collection.imageFilePath })
      .from(collection)
      .where(eq(collection.id, id));

    await db.delete(collection).where(eq(collection.id, id));

    if (existing?.imageFilePath) {
      await deletePublicFile(existing.imageFilePath).catch(console.warn);
    }

    invalidate();
    return { success: true };
  } catch {
    return { success: false, error: "Failed to delete collection" };
  }
}

export async function toggleCollectionActive(
  id: string,
  isActive: boolean,
): Promise<Result> {
  try {
    await requireAdmin();
    uuidSchema.parse(id);
    z.boolean().parse(isActive);
    await db
      .update(collection)
      .set({ isActive, updatedAt: new Date() })
      .where(eq(collection.id, id));
    invalidate();
    return { success: true };
  } catch {
    return { success: false, error: "Failed to update collection" };
  }
}
