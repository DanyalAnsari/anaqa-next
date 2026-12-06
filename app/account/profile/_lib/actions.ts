"use server";

import path from "node:path";
import { auth, User } from "@/lib/auth";
import { requireUserSession } from "@/lib/auth/server";
import { saveOptimizedImage, deletePublicFile } from "@/lib/storage";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import type { ActionResult } from "@/types";
import { avatarFileSchema } from "./validations";
import { handleActionError, ValidationError, AppError } from "@/lib/errors";

function revalidateProfile() {
	revalidatePath("/account/profile");
	revalidatePath("/account");
}

async function CleanOldProfileImage(user: User) {
	if (!user.image) return;

	const match = user.image.match(/^\/avatars\/([^/\\]+)$/);
	if (!match) return;

	const filename = match[1];
	if (filename.includes("..") || !filename.startsWith(`${user.id}-`)) {
		return;
	}

	try {
		const avatarFolder = path.resolve(process.cwd(), "public", "avatars");
		const targetPath = path.resolve(avatarFolder, filename);
		if (targetPath.startsWith(avatarFolder + path.sep)) {
			await deletePublicFile(user.image);
		}
	} catch (cleanupError) {
		console.warn("Failed to delete previous avatar file:", cleanupError);
	}
}

export async function uploadAvatar(formData: FormData): Promise<ActionResult> {
	const parsedFile = avatarFileSchema.safeParse(formData.get("file"));

	try {
		if (!parsedFile.success) {
			throw new ValidationError(
				parsedFile.error.issues[0]?.message ?? "Invalid file input",
			);
		}
		const file = parsedFile.data;

		const { user } = await requireUserSession("/auth/sign-in");

		const bytes = await file.arrayBuffer();
		const buffer = Buffer.from(bytes);

		let url: string;
		try {
			const saved = await saveOptimizedImage(
				buffer,
				"avatars",
				`${user.id}-${Date.now()}`,
				{ maxWidth: 512, maxHeight: 512, quality: 85, format: "webp" },
			);
			url = saved.url;
		} catch (error) {
			console.error("Avatar image processing error:", error);
			throw new ValidationError(
				"Failed to process image. Please check the file and try again.",
			);
		}

		try {
			await auth.api.updateUser({
				headers: await headers(),
				body: {
					image: url,
				},
			});
		} catch {
			try {
				await deletePublicFile(url);
			} catch (rollbackError) {
				console.error(
					"Failed to rollback uploaded avatar file:",
					rollbackError,
				);
			}
			throw new AppError("Failed to update user avatar");
		}

		await CleanOldProfileImage(user);

		revalidateProfile();
		return { success: true };
	} catch (error) {
		unstable_rethrow(error);
		return handleActionError(error, "Failed to upload avatar");
	}
}

export async function deleteAvatar(): Promise<ActionResult> {
	try {
		const { user } = await requireUserSession("/auth/sign-in");

		await auth.api.updateUser({
			headers: await headers(),
			body: {
				image: null,
			},
		});

		await CleanOldProfileImage(user);

		revalidateProfile();
		return { success: true };
	} catch (error) {
		unstable_rethrow(error);
		return handleActionError(error, "Failed to delete avatar");
	}
}
