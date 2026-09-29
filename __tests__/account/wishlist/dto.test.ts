import { describe, it, expect } from "vitest";
import {
  serializeWishlistItem,
  serializeWishlistItems,
} from "@/app/account/wishlist/_lib/dto";

describe("Wishlist DTO Serializer", () => {
  const validItem = {
    productId: "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
    createdAt: new Date("2026-01-01T12:00:00Z"),
    product: {
      id: "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
      name: "Silk Abaya",
      slug: "silk-abaya",
      price: "199.99",
      comparePrice: "249.99",
      isActive: true,
      totalStock: 10,
      averageRating: "4.50",
      reviewCount: 12,
      image: {
        filePath: "/images/abaya-1.jpg",
        altText: null,
      },
    },
  };

  it("coerces string numbers to numbers and parses valid item", () => {
    const result = serializeWishlistItem(validItem);

    expect(result.productId).toBe(validItem.productId);
    expect(result.product.price).toBe(199.99);
    expect(result.product.comparePrice).toBe(249.99);
    expect(result.product.averageRating).toBe(4.5);
    expect(result.product.image?.filePath).toBe("/images/abaya-1.jpg");
  });

  it("handles null comparePrice and null image properly", () => {
    const itemWithoutExtras = {
      ...validItem,
      product: {
        ...validItem.product,
        comparePrice: null,
        image: null,
      },
    };

    const result = serializeWishlistItem(itemWithoutExtras);
    expect(result.product.comparePrice).toBeNull();
    expect(result.product.image).toBeNull();
  });

  it("serializes an array of wishlist items", () => {
    const results = serializeWishlistItems([validItem]);
    expect(results).toHaveLength(1);
    expect(results[0].product.name).toBe("Silk Abaya");
  });
});
