import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  createCategory,
  updateCategory,
  toggleCategoryActive,
  deleteCategory,
} from "@/app/admin/categories/_lib/actions";
import { requireAdmin } from "@/lib/auth/server";
import { db } from "@/database";

vi.mock("@/lib/auth/server", () => ({
  requireAdmin: vi.fn(),
}));

vi.mock("@/database", () => {
  const mockDb: any = {
    select: vi.fn(),
    insert: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  };
  return { db: mockDb };
});

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/lib/cache/revalidate", () => ({
  revalidateStorefrontCatalog: vi.fn(),
}));

describe("Category Server Actions", () => {
  const validCategoryId = "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11";
  const validCategoryInput = {
    name: "Luxury Silks",
    slug: "luxury-silks",
    description: "Premium silk fabrics",
    sortOrder: 1,
    isActive: true,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(requireAdmin).mockResolvedValue({
      user: { id: "admin-1", role: "admin" },
      session: { id: "session-1" },
    } as any);
  });

  describe("createCategory", () => {
    it("creates category and returns id", async () => {
      const mockInsert = vi.fn().mockReturnValue({
        values: vi.fn().mockReturnValue({
          returning: vi.fn().mockResolvedValue([{ id: validCategoryId }]),
        }),
      });
      (db as any).insert = mockInsert;

      const res = await createCategory(validCategoryInput);
      expect(res.success).toBe(true);
      if (res.success) {
        expect(res.data?.id).toBe(validCategoryId);
      }
    });

    it("fails with validation error on invalid name", async () => {
      const res = await createCategory({ ...validCategoryInput, name: "" });
      expect(res.success).toBe(false);
      if (!res.success) {
        expect(res.error).toContain("Name must be at least 2 characters");
      }
    });
  });

  describe("updateCategory", () => {
    it("updates category successfully", async () => {
      const mockUpdate = vi.fn().mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            returning: vi.fn().mockResolvedValue([{ id: validCategoryId }]),
          }),
        }),
      });
      (db as any).update = mockUpdate;

      const res = await updateCategory(validCategoryId, validCategoryInput);
      expect(res.success).toBe(true);
    });

    it("rejects invalid category ID", async () => {
      const res = await updateCategory("invalid-id", validCategoryInput);
      expect(res.success).toBe(false);
      if (!res.success) {
        expect(res.error).toContain("Invalid category ID");
      }
    });
  });

  describe("toggleCategoryActive", () => {
    it("updates isActive status", async () => {
      const mockUpdate = vi.fn().mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([]),
        }),
      });
      (db as any).update = mockUpdate;

      const res = await toggleCategoryActive(validCategoryId, false);
      expect(res.success).toBe(true);
    });
  });

  describe("deleteCategory", () => {
    it("deletes category by ID", async () => {
      const mockDelete = vi.fn().mockReturnValue({
        where: vi.fn().mockResolvedValue([]),
      });
      (db as any).delete = mockDelete;

      const res = await deleteCategory(validCategoryId);
      expect(res.success).toBe(true);
    });
  });
});
