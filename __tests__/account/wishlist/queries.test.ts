import { describe, it, expect, vi, beforeEach } from "vitest";
import { getUserWishlist } from "@/app/account/wishlist/_lib/queries";
import { db } from "@/database";

vi.mock("@/database", () => {
  const mockFindMany = vi.fn();
  return {
    db: {
      query: {
        wishlist: {
          findMany: mockFindMany,
        },
      },
    },
  };
});

describe("Wishlist Queries", () => {
  const userId = "11111111-1111-4111-8111-111111111111";
  const productId = "22222222-2222-4222-8222-222222222222";

  const rawWishlistItem = {
    productId,
    createdAt: new Date("2026-01-01T12:00:00Z"),
    product: {
      id: productId,
      name: "Embroidered Kaftan",
      slug: "embroidered-kaftan",
      price: "150.00",
      comparePrice: null,
      isActive: true,
      totalStock: 5,
      averageRating: "4.80",
      reviewCount: 9,
      variants: [
        {
          variantImages: [
            {
              image_path: "/products/kaftan-front.jpg",
              primary: true,
            },
          ],
        },
      ],
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("fetches wishlist with primary variant filter and maps image correctly", async () => {
    vi.mocked(db.query.wishlist.findMany).mockResolvedValue([
      rawWishlistItem as any,
    ]);

    const result = await getUserWishlist(userId);

    expect(db.query.wishlist.findMany).toHaveBeenCalledTimes(1);
    expect(result).toHaveLength(1);
    expect(result[0].productId).toBe(productId);
    expect(result[0].product.name).toBe("Embroidered Kaftan");
    expect(result[0].product.price).toBe(150);
    expect(result[0].product.image?.filePath).toBe("/products/kaftan-front.jpg");
  });

  it("returns null for image when product has no variants or images", async () => {
    vi.mocked(db.query.wishlist.findMany).mockResolvedValue([
      {
        ...rawWishlistItem,
        product: {
          ...rawWishlistItem.product,
          variants: [],
        },
      } as any,
    ]);

    const result = await getUserWishlist(userId);
    expect(result[0].product.image).toBeNull();
  });
});
