import { describe, it, expect } from "vitest";
import {
  productDetailDtoSchema,
  productReviewDtoSchema,
  serializeProductDetail,
  serializeProductReviews,
} from "@/app/(store)/products/[slug]/_lib/dto";

describe("Product Detail DTO & Serialization", () => {
  const rawProductDetail = {
    id: "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
    name: "Pure Silk Embroidered Abaya",
    slug: "pure-silk-abaya",
    description: "Handcrafted pure silk abaya featuring delicate metallic embroidery.",
    shortDescription: "Elegant pure silk abaya with subtle embroidery.",
    price: "799.00",
    comparePrice: "999.00",
    categoryId: "c1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
    tags: ["silk", "abaya", "luxury", "eid"],
    gender: "women",
    totalStock: 8,
    averageRating: "4.92",
    reviewCount: 14,
    isActive: true,
    category: {
      name: "Abayas",
      slug: "abayas",
    },
    variants: [
      {
        id: "d1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
        size: "M" as const,
        stock: 5,
        sku: "ANQ-ABY-SLK-M",
        isPrimary: true,
        variantImages: [
          {
            image_path: "/products/silk-abaya-1.jpg",
            primary: true,
          },
        ],
      },
    ],
  };

  const rawReview = {
    id: "e1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
    rating: 5,
    title: "Exquisite Craftsmanship",
    comment: "The silk quality is unparalleled and the draping is effortless.",
    isVerifiedPurchase: true,
    createdAt: new Date("2026-02-15T14:30:00Z"),
    userName: "Layla M.",
    userAvatar: "/avatars/fatima.jpg",
  };

  it("coerces prices and ratings in productDetailDtoSchema", () => {
    const parsed = productDetailDtoSchema.parse(rawProductDetail);
    expect(parsed.price).toBe(799);
    expect(parsed.comparePrice).toBe(999);
    expect(parsed.averageRating).toBe(4.92);
    expect(parsed.variants).toHaveLength(1);
    expect(parsed.variants[0].variantImages?.[0].image_path).toBe(
      "/products/silk-abaya-1.jpg",
    );
  });

  it("serializes product detail via serializeProductDetail", () => {
    const serialized = serializeProductDetail(rawProductDetail);
    expect(serialized.name).toBe("Pure Silk Embroidered Abaya");
    expect(serialized.category?.slug).toBe("abayas");
  });

  it("serializes product reviews via serializeProductReviews", () => {
    const parsed = productReviewDtoSchema.parse(rawReview);
    expect(parsed.rating).toBe(5);
    expect(parsed.userName).toBe("Layla M.");

    const list = serializeProductReviews([rawReview]);
    expect(list).toHaveLength(1);
    expect(list[0].title).toBe("Exquisite Craftsmanship");
  });
});
