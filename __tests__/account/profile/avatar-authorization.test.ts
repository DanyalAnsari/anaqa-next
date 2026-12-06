import { describe, it, expect, vi, beforeEach } from "vitest";
import { deleteAvatar } from "@/app/account/profile/_lib/actions";
import { requireUserSession } from "@/lib/auth/server";
import { auth } from "@/lib/auth";
import { deletePublicFile } from "@/lib/storage";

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
  deletePublicFile: vi.fn(),
  saveOptimizedImage: vi.fn(),
}));

vi.mock("next/headers", () => ({
  headers: vi.fn().mockResolvedValue(new Headers()),
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

describe("Issue N9: Avatar deletion authorization", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(auth.api.updateUser).mockResolvedValue({} as any);
  });

  it("does NOT delete avatar if image belongs to another user", async () => {
    vi.mocked(requireUserSession).mockResolvedValue({
      user: {
        id: "user-123",
        email: "attacker@example.com",
        name: "Attacker",
        emailVerified: true,
        image: "/avatars/victim-456-avatar.webp",
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any,
      session: {} as any,
    });

    const result = await deleteAvatar();

    expect(result.success).toBe(true);
    expect(deletePublicFile).not.toHaveBeenCalled();
  });

  it("does NOT delete avatar if filename contains path traversal or extra slashes", async () => {
    vi.mocked(requireUserSession).mockResolvedValue({
      user: {
        id: "user-123",
        email: "attacker@example.com",
        name: "Attacker",
        emailVerified: true,
        image: "/avatars/user-123-../other.webp",
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any,
      session: {} as any,
    });

    const result = await deleteAvatar();

    expect(result.success).toBe(true);
    expect(deletePublicFile).not.toHaveBeenCalled();
  });

  it("deletes avatar if image filename starts with user id and has no directory traversal", async () => {
    vi.mocked(requireUserSession).mockResolvedValue({
      user: {
        id: "user-123",
        email: "user@example.com",
        name: "User",
        emailVerified: true,
        image: "/avatars/user-123-1700000000.webp",
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any,
      session: {} as any,
    });

    const result = await deleteAvatar();

    expect(result.success).toBe(true);
    expect(deletePublicFile).toHaveBeenCalledWith("/avatars/user-123-1700000000.webp");
  });
});
