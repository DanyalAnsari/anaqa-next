import { describe, it, expect, vi, beforeEach } from "vitest";
import { uploadAvatar, deleteAvatar } from "@/app/account/profile/_lib/actions";
import { requireUserSession } from "@/lib/auth/server";
import { auth } from "@/lib/auth";
import { saveOptimizedImage, deletePublicFile } from "@/lib/storage";
import { revalidatePath } from "next/cache";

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

describe("Profile Server Actions", () => {
  const mockUser = {
    id: "user-123",
    email: "test@example.com",
    name: "Test User",
    emailVerified: true,
    image: "/avatars/user-123-old-avatar.jpg",
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("uploadAvatar", () => {
    it("returns error if no valid file is provided in FormData", async () => {
      const formData = new FormData();
      // No file attached
      const result = await uploadAvatar(formData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toBeDefined();
      }
    });

    it("returns error if uploaded file exceeds 5MB limit", async () => {
      const formData = new FormData();
      const largeFile = new File([new Uint8Array(6 * 1024 * 1024)], "large.jpg", {
        type: "image/jpeg",
      });
      formData.append("file", largeFile);

      const result = await uploadAvatar(formData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain("less than 5MB");
      }
    });

    it("returns error if uploaded file has invalid MIME type", async () => {
      const formData = new FormData();
      const textFile = new File(["some text"], "doc.txt", {
        type: "text/plain",
      });
      formData.append("file", textFile);

      const result = await uploadAvatar(formData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain("Invalid file type");
      }
    });

    it("successfully uploads avatar, cleans old avatar, updates user, and revalidates path", async () => {
      vi.mocked(requireUserSession).mockResolvedValue({
        user: mockUser as any,
        session: {} as any,
      });
      vi.mocked(saveOptimizedImage).mockResolvedValue({
        url: "/avatars/user-123-123456789.webp",
        absolutePath: "/public/avatars/user-123-123456789.webp",
        width: 512,
        height: 512,
        format: "webp",
      });
      vi.mocked(auth.api.updateUser).mockResolvedValue({} as any);

      const formData = new FormData();
      const validFile = new File(["dummy image buffer"], "new-avatar.png", {
        type: "image/png",
      });
      formData.append("file", validFile);

      const result = await uploadAvatar(formData);

      expect(result.success).toBe(true);
      expect(deletePublicFile).toHaveBeenCalledWith("/avatars/user-123-old-avatar.jpg");
      expect(saveOptimizedImage).toHaveBeenCalledWith(
        expect.any(Buffer),
        "avatars",
        expect.stringMatching(/^user-123-\d+$/),
        expect.objectContaining({ format: "webp" }),
      );
      expect(auth.api.updateUser).toHaveBeenCalledWith({
        headers: expect.any(Headers),
        body: {
          image: "/avatars/user-123-123456789.webp",
        },
      });
      expect(revalidatePath).toHaveBeenCalledWith("/account/profile");
      expect(revalidatePath).toHaveBeenCalledWith("/account");
    });

    it("rolls back newly saved file if auth.api.updateUser fails", async () => {
      vi.mocked(requireUserSession).mockResolvedValue({
        user: mockUser as any,
        session: {} as any,
      });
      vi.mocked(saveOptimizedImage).mockResolvedValue({
        url: "/avatars/newly-saved.webp",
        absolutePath: "/public/avatars/newly-saved.webp",
        width: 512,
        height: 512,
        format: "webp",
      });
      vi.mocked(auth.api.updateUser).mockRejectedValue(
        new Error("Database connection error"),
      );

      const formData = new FormData();
      const validFile = new File(["dummy"], "avatar.jpg", {
        type: "image/jpeg",
      });
      formData.append("file", validFile);

      const result = await uploadAvatar(formData);

      expect(result.success).toBe(false);
      expect(deletePublicFile).toHaveBeenCalledWith("/avatars/newly-saved.webp");
      if (!result.success) {
        expect(result.error).toBe("Failed to update user avatar");
      }
    });
  });

  describe("deleteAvatar", () => {
    it("deletes old avatar file, updates user to image: null, and revalidates", async () => {
      vi.mocked(requireUserSession).mockResolvedValue({
        user: mockUser as any,
        session: {} as any,
      });
      vi.mocked(auth.api.updateUser).mockResolvedValue({} as any);

      const result = await deleteAvatar();

      expect(result.success).toBe(true);
      expect(deletePublicFile).toHaveBeenCalledWith("/avatars/user-123-old-avatar.jpg");
      expect(auth.api.updateUser).toHaveBeenCalledWith({
        headers: expect.any(Headers),
        body: {
          image: null,
        },
      });
      expect(revalidatePath).toHaveBeenCalledWith("/account/profile");
      expect(revalidatePath).toHaveBeenCalledWith("/account");
    });

    it("handles error gracefully when deleteAvatar fails", async () => {
      vi.mocked(requireUserSession).mockRejectedValue(
        new Error("Unexpected session error"),
      );

      const result = await deleteAvatar();

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toBe("Failed to delete avatar");
      }
    });
  });
});
