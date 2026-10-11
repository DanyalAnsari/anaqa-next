import { describe, it, expect } from "vitest";
import {
  serializeReviews,
  serializeReview,
  serializeRecentReviews,
  recentReviewDtoSchema,
} from "@/app/account/reviews/_lib/dto";

describe("Reviews DTO Schemas", () => {
  const sampleReview = {
    id: "a1b2c3d4-e5f6-4a8b-8c0d-1e2f3a4b5c6d",
    userId: "b1b2c3d4-e5f6-4a8b-8c0d-1e2f3a4b5c6d",
    productId: "c1b2c3d4-e5f6-4a8b-8c0d-1e2f3a4b5c6d",
    orderId: null,
    rating: 5,
    title: "Incredible Quality",
    comment: "The fabric and embroidery are top tier. Highly recommended!",
    isVerifiedPurchase: true,
    isApproved: true,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z"),
    productName: "Luxury Silk Abaya",
    productSlug: "luxury-silk-abaya",
    productPrice: "299.99",
    productIsActive: true,
    imageUrl: "/images/abaya-silk.jpg",
    imageAlt: "Luxury Silk Abaya",
  };

  it("validates and serializes a review with decimal price conversion", () => {
    const parsed = serializeReview(sampleReview);
    expect(parsed.id).toBe(sampleReview.id);
    expect(parsed.productPrice).toBe(299.99);
    expect(typeof parsed.productPrice).toBe("number");
    expect(parsed.title).toBe("Incredible Quality");
    expect(parsed.isVerifiedPurchase).toBe(true);
  });

  it("serializes an array of user reviews", () => {
    const reviews = serializeReviews([sampleReview]);
    expect(reviews).toHaveLength(1);
    expect(reviews[0].productName).toBe("Luxury Silk Abaya");
    expect(reviews[0].productPrice).toBe(299.99);
  });

  it("provides defaults for optional image fields", () => {
    const withoutImages = {
      ...sampleReview,
      imageUrl: undefined,
      imageAlt: undefined,
    };
    const parsed = serializeReview(withoutImages);
    expect(parsed.imageUrl).toBeNull();
    expect(parsed.imageAlt).toBe("");
  });

  it("serializes recent reviews via serializeRecentReviews", () => {
    const rawRecent = [
      {
        id: "r1",
        rating: 5,
        title: "Lovely",
        comment: "Great quality",
        isApproved: true,
        isVerifiedPurchase: true,
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
        productName: "Silk Abaya",
        productSlug: "silk-abaya",
      },
    ];

    const result = serializeRecentReviews(rawRecent);
    expect(result).toHaveLength(1);
    expect(result[0].productName).toBe("Silk Abaya");
    expect(result[0].rating).toBe(5);
    expect(recentReviewDtoSchema.safeParse(result[0]).success).toBe(true);
  });
});
