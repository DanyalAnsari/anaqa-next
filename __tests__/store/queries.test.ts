import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  getFeaturedProducts,
  getFeaturedCollections,
  getStoreCategories,
} from "@/app/(store)/_lib/queries";
import {
  getSearchCategories,
  searchStoreProducts,
} from "@/app/(store)/search/_lib/queries";
import {
  getCartData,
  getCartItemCount,
} from "@/app/(store)/cart/_lib/queries";
import { getOrderConfirmation } from "@/app/(store)/checkout/_lib/queries";
import {
  getCollectionDetail,
  getAllCollections,
} from "@/app/(store)/collections/[slug]/_lib/queries";
import { db } from "@/database";
import { getProductsPrimaryImages } from "@/database/queries/products";

vi.mock("@/database/queries/products", () => ({
  getProductsPrimaryImages: vi.fn(),
}));

vi.mock("@/database", () => {
  const mockDb: any = {
    query: {
      product: {
        findMany: vi.fn(),
        findFirst: vi.fn(),
      },
      collection: {
        findMany: vi.fn(),
      },
    },
    select: vi.fn(),
  };
  return { db: mockDb };
});

describe("Store DAL Queries", () => {
  const validProdId = "11111111-1111-4111-8111-111111111111";
  const validCollId = "22222222-2222-4222-8222-222222222222";
  const validCatId = "33333333-3333-4333-8333-333333333333";

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Store Home Queries", () => {
    it("fetches featured products and attaches primary image", async () => {
      const mockRawProduct = {
        id: validProdId,
        name: "Emerald Silk Abaya",
        slug: "emerald-silk-abaya",
        price: "249.99",
        comparePrice: "299.99",
        thumbnail: "/products/emerald-1.jpg",
        averageRating: "4.8",
        reviewCount: 15,
        totalStock: 8,
      };

      vi.mocked(db.query.product.findMany).mockResolvedValue([mockRawProduct as any]);
      vi.mocked(getProductsPrimaryImages).mockResolvedValue([
        { productId: validProdId, filePath: "/products/emerald-1.jpg", altText: null },
      ]);

      const result = await getFeaturedProducts(4);
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe("Emerald Silk Abaya");
      expect(result[0].price).toBe(249.99);
      expect(result[0].comparePrice).toBe(299.99);
      expect(result[0].image.filePath).toBe("/products/emerald-1.jpg");
    });

    it("fetches featured collections", async () => {
      const mockRawCollection = {
        id: validCollId,
        name: "Eid Collection",
        slug: "eid-collection",
        description: "Bespoke festive silhouettes",
        imageFilePath: "/collections/eid.jpg",
        isActive: true,
      };

      vi.mocked(db.query.collection.findMany).mockResolvedValue([mockRawCollection as any]);

      const result = await getFeaturedCollections(2);
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe("Eid Collection");
    });

    it("fetches store categories with aggregated product count", async () => {
      const mockCategories = [
        {
          id: validCatId,
          name: "Abayas",
          slug: "abayas",
          description: "Luxury modest abayas",
          isActive: true,
          sortOrder: 1,
          productCount: 12,
        },
      ];

      const selectChain = {
        from: vi.fn().mockReturnThis(),
        leftJoin: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        groupBy: vi.fn().mockReturnThis(),
        orderBy: vi.fn().mockResolvedValue(mockCategories),
      };
      vi.mocked(db.select).mockReturnValue(selectChain as any);

      const result = await getStoreCategories();
      expect(result).toHaveLength(1);
      expect(result[0].productCount).toBe(12);
    });
  });

  describe("Search Queries", () => {
    it("returns empty array for empty search queries without hitting db", async () => {
      const result = await searchStoreProducts("   ");
      expect(result).toEqual([]);
    });

    it("fetches matching products and attaches images", async () => {
      const mockProduct = {
        id: validProdId,
        name: "Classic Beige Linen Abaya",
        slug: "classic-beige-linen-abaya",
        price: "180.00",
        comparePrice: null,
        thumbnail: "/products/beige-1.jpg",
        averageRating: "5.0",
        reviewCount: 3,
        totalStock: 5,
      };

      const selectChain = {
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue([mockProduct]),
      };
      vi.mocked(db.select).mockReturnValue(selectChain as any);
      vi.mocked(getProductsPrimaryImages).mockResolvedValue([
        { productId: validProdId, filePath: "/products/beige-1.jpg", altText: null },
      ]);

      const result = await searchStoreProducts("linen", 10);
      expect(result).toHaveLength(1);
      expect(result[0].slug).toBe("classic-beige-linen-abaya");
      expect(result[0].price).toBe(180);
      expect(result[0].comparePrice).toBeNull();
    });

    it("fetches search categories", async () => {
      const mockCategories = [{ id: validCatId, name: "Hijabs", slug: "hijabs" }];
      const selectChain = {
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        orderBy: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue(mockCategories),
      };
      vi.mocked(db.select).mockReturnValue(selectChain as any);

      const result = await getSearchCategories(5);
      expect(result).toHaveLength(1);
      expect(result[0].slug).toBe("hijabs");
    });
  });

  describe("Cart Queries", () => {
    it("returns empty cart if no userId provided", async () => {
      const result = await getCartData();
      expect(result.items).toEqual([]);
      expect(result.itemCount).toBe(0);
      expect(result.subtotal).toBe(0);
    });

    it("returns 0 cart item count if userId is missing", async () => {
      const count = await getCartItemCount(undefined);
      expect(count).toBe(0);
    });
  });

  describe("Order Confirmation Query", () => {
    it("returns null if order not found", async () => {
      const selectChain = {
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue([]),
      };
      vi.mocked(db.select).mockReturnValue(selectChain as any);

      const result = await getOrderConfirmation(validProdId, validCatId);
      expect(result).toBeNull();
    });
  });

  describe("Collection Detail Queries", () => {
    it("returns null when collection slug is not found", async () => {
      const selectChain = {
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue([]),
      };
      vi.mocked(db.select).mockReturnValue(selectChain as any);

      const result = await getCollectionDetail("non-existent");
      expect(result).toBeNull();
    });

    it("returns all active collections", async () => {
      const mockCollections = [
        {
          id: validCollId,
          name: "Signature Collection",
          slug: "signature",
          description: "Refined everyday elegance",
          imageFilePath: "/collections/signature.jpg",
          isActive: true,
        },
      ];

      const selectChain = {
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        orderBy: vi.fn().mockResolvedValue(mockCollections),
      };
      vi.mocked(db.select).mockReturnValue(selectChain as any);

      const result = await getAllCollections();
      expect(result).toHaveLength(1);
      expect(result[0].slug).toBe("signature");
    });
  });
});
