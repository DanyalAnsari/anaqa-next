import { describe, it, expect, vi, beforeEach } from "vitest";
import { createProduct } from "@/app/admin/products/new/_lib/actions";
import { updateProduct } from "@/app/admin/products/[id]/edit/_lib/actions";
import {
  toggleProductActive,
  uploadProductImage,
} from "@/app/admin/products/_lib/actions";
import { requireAdmin } from "@/lib/auth/server";
import { db } from "@/database";
import { saveOptimizedImage } from "@/lib/storage";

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
  mockDb.transaction = vi.fn(async (cb) => cb(mockDb));
  return { db: mockDb };
});

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
}));

vi.mock("@/lib/storage", () => ({
  saveOptimizedImage: vi.fn(),
}));

describe("Product Server Actions", () => {
  const validProductInput = {
    name: "Classic Silk Caftan",
    description: "Handcrafted flowing silk garment.",
    shortDescription: "Timeless modest luxury.",
    price: 350,
    comparePrice: 420,
    categoryId: "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11",
    collectionId: "b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22",
    tags: ["luxury", "silk"],
    gender: "women" as const,
    isActive: true,
    isFeatured: false,
    variants: [
      {
        size: "M" as const,
        stock: 10,
        sku: "CFT-SLK-M",
        isPrimary: true,
        variantImages: [{ image_path: "/products/cft.webp", primary: true }],
      },
    ],
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(requireAdmin).mockResolvedValue({
      user: { id: "admin-1", role: "admin" },
      session: { id: "session-1" },
    } as any);
  });

  describe("createProduct", () => {
    it("successfully creates product and variants within a transaction", async () => {
      const mockInsert = vi.fn().mockReturnValue({
        values: vi.fn().mockReturnValue({
          returning: vi.fn().mockResolvedValue([{ id: "prod-123" }]),
        }),
      });
      (db as any).insert = mockInsert;

      const result = await createProduct(validProductInput);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data?.id).toBe("prod-123");
      }
      expect(requireAdmin).toHaveBeenCalled();
      expect(db.transaction).toHaveBeenCalled();
    });

    it("returns validation error on invalid product payload", async () => {
      const result = await createProduct({
        ...validProductInput,
        name: "", // Invalid
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain("Name must be at least 2 characters");
      }
      expect(db.transaction).not.toHaveBeenCalled();
    });

    it("returns error if admin check fails", async () => {
      vi.mocked(requireAdmin).mockRejectedValue(new Error("Unauthorized admin"));

      const result = await createProduct(validProductInput);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toBe("Unauthorized admin");
      }
    });
  });

  describe("updateProduct", () => {
    const validProductId = "c0eebc99-9c0b-4ef8-bb6d-6bb9bd380a33";

    it("successfully updates product and replaces variants", async () => {
      const mockUpdate = vi.fn().mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            returning: vi.fn().mockResolvedValue([{ id: validProductId, slug: "classic-silk-caftan" }]),
          }),
        }),
      });
      const mockSelect = vi.fn().mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([]),
        }),
      });
      const mockDelete = vi.fn().mockReturnValue({
        where: vi.fn().mockResolvedValue([]),
      });
      const mockInsert = vi.fn().mockReturnValue({
        values: vi.fn().mockResolvedValue([]),
      });

      (db as any).update = mockUpdate;
      (db as any).select = mockSelect;
      (db as any).delete = mockDelete;
      (db as any).insert = mockInsert;

      const result = await updateProduct(validProductId, validProductInput);

      expect(result.success).toBe(true);
      expect(db.transaction).toHaveBeenCalled();
    });

    it("fails with validation error on invalid product ID", async () => {
      const result = await updateProduct("invalid-id", validProductInput);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain("Invalid product ID");
      }
      expect(db.transaction).not.toHaveBeenCalled();
    });
  });

  describe("toggleProductActive", () => {
    const validProductId = "c0eebc99-9c0b-4ef8-bb6d-6bb9bd380a33";

    it("updates product active status", async () => {
      const mockUpdate = vi.fn().mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([]),
        }),
      });
      (db as any).update = mockUpdate;

      const result = await toggleProductActive(validProductId, false);

      expect(result.success).toBe(true);
      expect(db.update).toHaveBeenCalled();
    });
  });

  describe("uploadProductImage", () => {
    it("rejects non-image or empty files", async () => {
      const formData = new FormData();
      formData.append("file", new File([], "test.txt", { type: "text/plain" }));

      const result = await uploadProductImage(formData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain("No image file provided");
      }
    });

    it("rejects disallowed MIME formats", async () => {
      const formData = new FormData();
      formData.append(
        "file",
        new File(["dummy data"], "malicious.exe", { type: "application/x-msdownload" }),
      );

      const result = await uploadProductImage(formData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain("Invalid file format");
      }
    });

    it("successfully optimizes and saves valid image file", async () => {
      vi.mocked(saveOptimizedImage).mockResolvedValue({
        url: "/products/prod_12345.webp",
        absolutePath: "C:/path/public/products/prod_12345.webp",
        width: 1200,
        height: 1600,
        format: "webp",
      });

      const formData = new FormData();
      formData.append(
        "file",
        new File([new Uint8Array(100)], "sample.jpg", { type: "image/jpeg" }),
      );

      const result = await uploadProductImage(formData);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data?.url).toBe("/products/prod_12345.webp");
      }
      expect(saveOptimizedImage).toHaveBeenCalledWith(
        expect.any(Buffer),
        "products",
        expect.stringMatching(/^prod_/),
        expect.objectContaining({ format: "webp", quality: 82 }),
      );
    });
  });
});
