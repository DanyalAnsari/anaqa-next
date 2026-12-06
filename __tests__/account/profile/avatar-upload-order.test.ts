import { describe, it, expect, vi, beforeEach } from "vitest";
import { uploadAvatar, deleteAvatar } from "@/app/account/profile/_lib/actions";
import { requireUserSession } from "@/lib/auth/server";
import { auth } from "@/lib/auth";
import { saveOptimizedImage, deletePublicFile } from "@/lib/storage";

vi.mock("@/lib/auth/server", () => ({
  requireUserSession: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({
  auth: {
    api: {
      updateUser: vi.fn(),
    },
  },
}));

vi.mock("@/lib/storage", () => ({
  saveOptimizedImage: vi.fn(),
  deletePublicFile: vi.fn(),
}));

vi.mock("next/headers", () => ({
  headers: vi.fn().mockResolvedValue(new Headers()),
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

describe("Issue N10: Avatar upload order and failure handling", () => {
  const mockUser = {
    id: "user-123",
    email: "user@example.com",
    name: "Test User",
    emailVerified: true,
    image: "/avatars/user-123-old.webp",
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(requireUserSession).mockResolvedValue({
      user: mockUser as any,
      session: {} as any,
    });
  });

  it("does not delete old avatar if user update fails, and deletes only the new file", async () => {
    vi.mocked(saveOptimizedImage).mockResolvedValue({
      url: "/avatars/user-123-new.webp",
      absolutePath: "/public/avatars/user-123-new.webp",
      width: 512,
      height: 512,
      format: "webp",
    });
    vi.mocked(auth.api.updateUser).mockRejectedValue(new Error("DB failure"));

    const formData = new FormData();
    const file = new File(["dummy content"], "avatar.jpg", { type: "image/jpeg" });
    formData.append("file", file);

    const result = await uploadAvatar(formData);

    expect(result.success).toBe(false);
    expect(deletePublicFile).toHaveBeenCalledWith("/avatars/user-123-new.webp");
    // Old avatar must NOT be deleted if update fails
    expect(deletePublicFile).not.toHaveBeenCalledWith("/avatars/user-123-old.webp");
  });

  it("returns a friendly error message and does not delete old avatar if image processing fails", async () => {
    vi.mocked(saveOptimizedImage).mockRejectedValue(
      new Error("Input buffer contains unsupported image format"),
    );

    const formData = new FormData();
    const file = new File(["corrupted content"], "avatar.jpg", { type: "image/jpeg" });
    formData.append("file", file);

    const result = await uploadAvatar(formData);

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toMatch(/failed to process image|check the file/i);
    }
    expect(deletePublicFile).not.toHaveBeenCalled();
    expect(auth.api.updateUser).not.toHaveBeenCalled();
  });
});

describe("deleteAvatar order", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(requireUserSession).mockResolvedValue({
      user: {
        id: "user-123",
        email: "user@example.com",
        name: "Test User",
        emailVerified: true,
        image: "/avatars/user-123-old.webp",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      session: {} as never,
    } as never);
  });

  it("keeps the old file if the user update fails", async () => {
    vi.mocked(auth.api.updateUser).mockRejectedValue(new Error("DB failure"));

    const result = await deleteAvatar();

    expect(result.success).toBe(false);
    expect(deletePublicFile).not.toHaveBeenCalled();
  });

  it("deletes the old file after the user is updated", async () => {
    vi.mocked(auth.api.updateUser).mockResolvedValue({} as never);

    const result = await deleteAvatar();

    expect(result.success).toBe(true);
    expect(deletePublicFile).toHaveBeenCalledWith("/avatars/user-123-old.webp");
  });
});
