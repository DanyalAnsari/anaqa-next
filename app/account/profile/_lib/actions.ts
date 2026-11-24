"use server";

import path from "node:path";
import { auth, User } from "@/lib/auth";
import { requireUserSession } from "@/lib/auth/server";
import { saveOptimizedImage, deletePublicFile } from "@/lib/storage";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import type { ActionResult } from "@/types";
import { avatarFileSchema } from "./validations";
import { isAppError, ValidationError, AppError } from "@/lib/errors";

function revalidateProfile() {
	revalidatePath("/account/profile");
	revalidatePath("/account");
}

async function CleanOldProfileImage(user: User) {
	if (user.image && user.image.startsWith("/avatars/")) {
		try {
			const avatarFolder = path.resolve(process.cwd(), "public", "avatars");
			const targetPath = path.resolve(process.cwd(), "public", `.${user.image}`);
			if (targetPath.startsWith(avatarFolder)) {
				await deletePublicFile(user.image);
			}
		} catch (cleanupError) {
			console.warn("Failed to delete previous avatar file:", cleanupError);
		}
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

		await CleanOldProfileImage(user);

		const { url } = await saveOptimizedImage(
			buffer,
			"avatars",
			`${user.id}-${Date.now()}`,
			{ maxWidth: 512, maxHeight: 512, quality: 85, format: "webp" },
		);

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

		revalidateProfile();
		return { success: true };
	} catch (error) {
		let message = "Failed to upload avatar";
		if (isAppError(error) || error instanceof Error) message = error.message;

		return { success: false, error: message };
	}
}

export async function deleteAvatar(): Promise<ActionResult> {
	try {
		const { user } = await requireUserSession("/auth/sign-in");
		await CleanOldProfileImage(user);

		await auth.api.updateUser({
			headers: await headers(),
			body: {
				image: null,
			},
		});

		revalidateProfile();
		return { success: true };
	} catch (error) {
		return {
			success: false,
			error: error instanceof Error ? error.message : "Failed to delete avatar",
		};
	}
}
