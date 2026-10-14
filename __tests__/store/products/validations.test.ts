import { describe, it, expect } from "vitest";
import {
  wishlistMutationSchema,
  waitlistMutationSchema,
  reviewMutationSchema,
} from "@/app/(store)/products/[slug]/_lib/validations";

describe("Product Detail Validations", () => {
  const validUuid = "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d";

  describe("wishlistMutationSchema", () => {
    it("validates valid productId", () => {
      const result = wishlistMutationSchema.safeParse({
        productId: validUuid,
      });
      expect(result.success).toBe(true);
    });

    it("rejects non-uuid productId", () => {
      const result = wishlistMutationSchema.safeParse({
        productId: "123",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("waitlistMutationSchema", () => {
    it("validates valid productId and size", () => {
      const result = waitlistMutationSchema.safeParse({
        productId: validUuid,
        variantSize: "M",
      });
      expect(result.success).toBe(true);
    });

    it("rejects invalid size", () => {
      const result = waitlistMutationSchema.safeParse({
        productId: validUuid,
        variantSize: "SMALL",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("reviewMutationSchema", () => {
    it("validates valid review submission", () => {
      const result = reviewMutationSchema.safeParse({
        productId: validUuid,
        rating: 5,
        title: "Spectacular dress",
        comment: "This piece exceeded all my expectations for comfort and style.",
      });
      expect(result.success).toBe(true);
    });

    it("rejects out of bounds rating", () => {
      const result = reviewMutationSchema.safeParse({
        productId: validUuid,
        rating: 6,
        title: "Great",
        comment: "This is long enough comment to pass length check.",
      });
      expect(result.success).toBe(false);
    });

    it("rejects short comment", () => {
      const result = reviewMutationSchema.safeParse({
        productId: validUuid,
        rating: 5,
        title: "Great",
        comment: "Too short",
      });
      expect(result.success).toBe(false);
    });
  });
});
