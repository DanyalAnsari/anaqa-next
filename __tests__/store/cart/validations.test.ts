import { describe, it, expect } from "vitest";
import {
  addToCartSchema,
  updateCartItemQuantitySchema,
  applyCouponSchema,
} from "@/app/(store)/cart/_lib/validations";

describe("Cart Validations", () => {
  const validUuid = "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d";

  describe("addToCartSchema", () => {
    it("validates valid add to cart input", () => {
      const result = addToCartSchema.safeParse({
        productId: validUuid,
        size: "M",
        quantity: 2,
      });
      expect(result.success).toBe(true);
    });

    it("coerces string quantities to integer", () => {
      const result = addToCartSchema.safeParse({
        productId: validUuid,
        size: "L",
        quantity: "3",
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.quantity).toBe(3);
      }
    });

    it("rejects non-positive quantities", () => {
      const result = addToCartSchema.safeParse({
        productId: validUuid,
        size: "M",
        quantity: 0,
      });
      expect(result.success).toBe(false);
    });

    it("rejects invalid size", () => {
      const result = addToCartSchema.safeParse({
        productId: validUuid,
        size: "UNKNOWN",
        quantity: 1,
      });
      expect(result.success).toBe(false);
    });
  });

  describe("updateCartItemQuantitySchema", () => {
    it("validates positive quantity", () => {
      const result = updateCartItemQuantitySchema.safeParse({
        cartItemId: validUuid,
        quantity: 5,
      });
      expect(result.success).toBe(true);
    });

    it("rejects non-positive quantity", () => {
      const result = updateCartItemQuantitySchema.safeParse({
        cartItemId: validUuid,
        quantity: 0,
      });
      expect(result.success).toBe(false);
    });
  });

  describe("applyCouponSchema", () => {
    it("trims and uppercases coupon code", () => {
      const result = applyCouponSchema.safeParse({
        code: "  welcome10  ",
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.code).toBe("WELCOME10");
      }
    });

    it("rejects short code", () => {
      const result = applyCouponSchema.safeParse({
        code: "AB",
      });
      expect(result.success).toBe(false);
    });
  });
});
