import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  createCollection,
  updateCollection,
  toggleCollectionActive,
  deleteCollection,
} from "@/app/admin/collections/_lib/actions";
import { requireAdmin } from "@/lib/auth/server";
import { revalidateStorefrontCatalog } from "@/lib/cache/revalidate";
import { saveOptimizedImage, deletePublicFile } from "@/lib/storage";
import { db } from "@/database";

vi.mock("@/lib/auth/server", () => ({
  requireAdmin: vi.fn(),
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/lib/cache/revalidate", () => ({
  revalidateStorefrontCatalog: vi.fn(),
}));

vi.mock("@/lib/storage", () => ({
  saveOptimizedImage: vi.fn(),
  deletePublicFile: vi.fn(),
}));

vi.mock("@/database", () => ({
  db: {
    insert: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    select: vi.fn(),
  },
}));

describe("Admin Collections Server Actions", () => {
  const validCollectionId = "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11";

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(requireAdmin).mockResolvedValue({
      user: { id: "admin-1", role: "admin" },
      session: { id: "session-1" },
    } as any);
  });

  describe("createCollection", () => {
    it("fails when image is missing", async () => {
      const formData = new FormData();
      formData.append("name", "Summer Drop");

      const result = await createCollection(formData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain("Collection image is required");
      }
    });

    it("creates collection successfully with sharp optimized image", async () => {
      vi.mocked(saveOptimizedImage).mockResolvedValue({
        url: "/collections/summer-drop.webp",
        absolutePath: "/path/to/collections/summer-drop.webp",
        width: 1600,
        height: 1200,
        format: "webp",
      });

      const mockInsert = vi.fn().mockReturnValue({
        values: vi.fn().mockReturnValue({
          returning: vi.fn().mockResolvedValue([{ id: validCollectionId }]),
        }),
      });
      (db as any).insert = mockInsert;

      const file = new File(["dummy"], "test.jpg", { type: "image/jpeg" });
      const formData = new FormData();
      formData.append("name", "Summer Drop");
      formData.append("image", file);

      const result = await createCollection(formData);
      expect(result.success).toBe(true);
      expect(saveOptimizedImage).toHaveBeenCalled();
      expect(revalidateStorefrontCatalog).toHaveBeenCalled();
    });
  });

  describe("updateCollection", () => {
    it("fails on invalid UUID", async () => {
      const formData = new FormData();
      formData.append("name", "Summer Drop");

      const result = await updateCollection("invalid-uuid", formData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain("Invalid collection ID");
      }
    });

    it("updates collection without new image successfully", async () => {
      const mockSelect = vi.fn().mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            limit: vi.fn().mockResolvedValue([
              { imageFilePath: "/collections/old.webp" },
            ]),
          }),
        }),
      });
      (db as any).select = mockSelect;

      const mockUpdate = vi.fn().mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([]),
        }),
      });
      (db as any).update = mockUpdate;

      const formData = new FormData();
      formData.append("name", "Updated Drop");

      const result = await updateCollection(validCollectionId, formData);
      expect(result.success).toBe(true);
      expect(saveOptimizedImage).not.toHaveBeenCalled();
    });
  });

  describe("toggleCollectionActive", () => {
    it("toggles status successfully", async () => {
      const mockUpdate = vi.fn().mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([]),
        }),
      });
      (db as any).update = mockUpdate;

      const result = await toggleCollectionActive(validCollectionId, false);
      expect(result.success).toBe(true);
      expect(revalidateStorefrontCatalog).toHaveBeenCalled();
    });
  });

  describe("deleteCollection", () => {
    it("deletes collection and removes its image", async () => {
      const mockSelect = vi.fn().mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            limit: vi.fn().mockResolvedValue([
              { imageFilePath: "/collections/existing.webp" },
            ]),
          }),
        }),
      });
      (db as any).select = mockSelect;

      const mockDelete = vi.fn().mockReturnValue({
        where: vi.fn().mockResolvedValue([]),
      });
      (db as any).delete = mockDelete;

      const result = await deleteCollection(validCollectionId);
      expect(result.success).toBe(true);
      expect(deletePublicFile).toHaveBeenCalledWith(
        "/collections/existing.webp",
      );
      expect(revalidateStorefrontCatalog).toHaveBeenCalled();
    });
  });
});
