"use server";

import path from "node:path";
import { auth } from "@/lib/auth";
import { getServerSession } from "@/lib/actions";
import { savePublicFile, deletePublicFile } from "@/lib/storage";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
];

type UploadAvatarResult =
  | {
      success: true;
      data: { url: string };
    }
  | { success: false; error: string };

export async function uploadAvatar(
  formData: FormData,
): Promise<UploadAvatarResult> {
  try {
    const session = await getServerSession();

    if (!session?.user) {
      return { success: false, error: "Unauthorized" };
    }

    const file = formData.get("file") as File;

    if (!file) {
      return { success: false, error: "No file provided" };
    }

    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      return {
        success: false,
        error:
          "Invalid file type. Please upload a JPEG, PNG, WebP, or GIF image.",
      };
    }

    if (file.size > MAX_FILE_SIZE) {
      return {
        success: false,
        error: "File size must be less than 5MB.",
      };
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const ext = path.extname(file.name).toLowerCase() || ".jpg";
    const fileName = `${session.user.id}-${Date.now()}${ext}`;

    // Clean up previous avatar if it was stored locally
    if (session.user.image && session.user.image.startsWith("/avatars/")) {
      await deletePublicFile(session.user.image);
    }

    const { url } = await savePublicFile(buffer, "avatars", fileName);

    // Update user avatar in Better-Auth
    await auth.api.updateUser({
      headers: await headers(),
      body: {
        image: url,
      },
    });

    revalidatePath("/account/profile");
    revalidatePath("/account");

    return {
      success: true,
      data: {
        url,
      },
    };
  } catch (error) {
    console.error("Avatar upload error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to upload avatar",
    };
  }
}

export async function deleteAvatar(): Promise<
  { success: true } | { success: false; error: string }
> {
  try {
    const session = await getServerSession();

    if (!session?.user) return { success: false, error: "Unauthorized" };

    // Clean up local avatar file if exists
    if (session.user.image && session.user.image.startsWith("/avatars/")) {
      await deletePublicFile(session.user.image);
    }

    // Clear avatar field in Better-Auth
    await auth.api.updateUser({
      headers: await headers(),
      body: {
        image: null,
      },
    });

    revalidatePath("/account/profile");
    revalidatePath("/account");

    return { success: true };
  } catch (error) {
    console.error("Avatar delete error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to delete avatar",
    };
  }
}
