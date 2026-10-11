import { describe, it, expect } from "vitest";
import { reviewActionSchema } from "@/app/admin/reviews/_lib/validations";
import {
  serializeReviewItems,
  serializeReviewStats,
} from "@/app/admin/reviews/_lib/dto";

describe("Review Validations & DTO", () => {
  const validUuid = "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11";

  describe("reviewActionSchema", () => {
    it("validates valid review UUID", () => {
      expect(reviewActionSchema.safeParse({ id: validUuid }).success).toBe(true);
    });

    it("rejects non-UUID", () => {
      expect(reviewActionSchema.safeParse({ id: "invalid-id" }).success).toBe(false);
    });
  });

  describe("DTO serializers", () => {
    it("serializes review items", () => {
      const items = [
        {
          id: validUuid,
          userName: "Fatima Al-Zahra",
          userEmail: "fatima@example.com",
          productName: "Embroidered Abaya",
          productId: validUuid,
          rating: 5,
          title: "Stunning quality",
          comment: "Fabric and embroidery are impeccable.",
          isVerifiedPurchase: true,
          isApproved: false,
          createdAt: new Date(),
        },
      ];

      const serialized = serializeReviewItems(items);
      expect(serialized).toHaveLength(1);
      expect(serialized[0].rating).toBe(5);
      expect(serialized[0].isApproved).toBe(false);
    });

    it("serializes review stats", () => {
      const stats = {
        total: 15,
        pending: 3,
        approved: 12,
      };

      const serialized = serializeReviewStats(stats);
      expect(serialized.total).toBe(15);
      expect(serialized.pending).toBe(3);
    });
  });
});
