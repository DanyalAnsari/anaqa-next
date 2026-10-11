import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  getUserReviews,
  getReviewById,
  getRecentReviews,
} from "@/app/account/reviews/_lib/queries";
import { db } from "@/database";

vi.mock("@/database", () => ({
  db: {
    query: {
      review: {
        findMany: vi.fn(),
        findFirst: vi.fn(),
      },
    },
  },
}));

describe("Reviews Relational Queries", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("fetches and serializes user reviews with product relations and images", async () => {
    const mockDbReviews = [
      {
        id: "a1b2c3d4-e5f6-4a8b-8c0d-1e2f3a4b5c6d",
        userId: "b1b2c3d4-e5f6-4a8b-8c0d-1e2f3a4b5c6d",
        productId: "c1b2c3d4-e5f6-4a8b-8c0d-1e2f3a4b5c6d",
        orderId: null,
        rating: 5,
        title: "Splendid",
        comment: "Beautiful texture and finish.",
        isVerifiedPurchase: true,
        isApproved: true,
        createdAt: new Date("2026-01-01T00:00:00Z"),
        updatedAt: new Date("2026-01-01T00:00:00Z"),
        product: {
          name: "Silk Abaya",
          slug: "silk-abaya",
          price: "199.99",
          isActive: true,
          variants: [
            {
              variantImages: [
                {
                  image_path: "/images/silk.jpg",
                  primary: true,
                },
              ],
            },
          ],
        },
      },
    ];

    vi.mocked(db.query.review.findMany).mockResolvedValue(mockDbReviews as any);

    const result = await getUserReviews("b1b2c3d4-e5f6-4a8b-8c0d-1e2f3a4b5c6d");
    expect(result).toHaveLength(1);
    expect(result[0].productPrice).toBe(199.99);
    expect(result[0].imageUrl).toBe("/images/silk.jpg");
    expect(result[0].productName).toBe("Silk Abaya");
  });

  it("fetches review by ID for specific user with product slug", async () => {
    const mockReview = {
      id: "a1b2c3d4-e5f6-4a8b-8c0d-1e2f3a4b5c6d",
      productId: "c1b2c3d4-e5f6-4a8b-8c0d-1e2f3a4b5c6d",
      product: {
        slug: "silk-abaya",
      },
    };

    vi.mocked(db.query.review.findFirst).mockResolvedValue(mockReview as any);

    const result = await getReviewById(
      "a1b2c3d4-e5f6-4a8b-8c0d-1e2f3a4b5c6d",
      "b1b2c3d4-e5f6-4a8b-8c0d-1e2f3a4b5c6d",
    );
    expect(result).toEqual({
      id: "a1b2c3d4-e5f6-4a8b-8c0d-1e2f3a4b5c6d",
      productId: "c1b2c3d4-e5f6-4a8b-8c0d-1e2f3a4b5c6d",
      productSlug: "silk-abaya",
    });
  });

  it("returns null when review is not found", async () => {
    vi.mocked(db.query.review.findFirst).mockResolvedValue(undefined as any);

    const result = await getReviewById(
      "a1b2c3d4-e5f6-4a8b-8c0d-1e2f3a4b5c6d",
      "b1b2c3d4-e5f6-4a8b-8c0d-1e2f3a4b5c6d",
    );
    expect(result).toBeNull();
  });

  describe("getRecentReviews", () => {
    it("fetches recent reviews with limit and returns mapped DTOs", async () => {
      vi.mocked(db.query.review.findMany).mockResolvedValue([
        {
          id: "r1",
          rating: 5,
          title: "Superb",
          comment: "Love it",
          isApproved: true,
          isVerifiedPurchase: true,
          createdAt: new Date("2026-01-01T00:00:00Z"),
          product: {
            name: "Silk Abaya",
            slug: "silk-abaya",
          },
        } as any,
      ]);

      const result = await getRecentReviews("user-1", 3);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({
        id: "r1",
        rating: 5,
        title: "Superb",
        comment: "Love it",
        isApproved: true,
        isVerifiedPurchase: true,
        createdAt: expect.any(Date),
        productName: "Silk Abaya",
        productSlug: "silk-abaya",
      });
      expect(db.query.review.findMany).toHaveBeenCalled();
    });
  });
});
