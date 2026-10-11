import { describe, it, expect } from "vitest";
import { couponMutationSchema } from "@/app/admin/coupons/_lib/validations";
import {
  serializeCouponItems,
  serializeCouponUsages,
} from "@/app/admin/coupons/_lib/dto";

describe("Coupon Validations & DTO", () => {
  const validUuid = "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11";

  describe("couponMutationSchema", () => {
    it("validates and transforms coupon code to uppercase", () => {
      const valid = {
        code: "summer2026",
        discountType: "percentage" as const,
        discountValue: 15,
        usageLimit: 100,
        perUserLimit: 1,
        validFrom: new Date(),
        validUntil: new Date(Date.now() + 86400000),
        isActive: true,
      };

      const result = couponMutationSchema.safeParse(valid);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.code).toBe("SUMMER2026");
        expect(result.data.discountValue).toBe(15);
      }
    });

    it("rejects codes shorter than 3 characters", () => {
      const invalid = {
        code: "ab",
        discountType: "percentage" as const,
        discountValue: 10,
        usageLimit: 50,
        validFrom: new Date(),
        validUntil: new Date(),
      };

      const result = couponMutationSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    it("rejects negative discount value", () => {
      const invalid = {
        code: "DISCOUNT",
        discountType: "fixed" as const,
        discountValue: -50,
        usageLimit: 10,
        validFrom: new Date(),
        validUntil: new Date(),
      };

      const result = couponMutationSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });
  });

  describe("DTO schemas & serializers", () => {
    it("serializes valid coupon items", () => {
      const row = {
        id: validUuid,
        code: "SAVE20",
        description: null,
        discountType: "percentage" as const,
        discountValue: 20,
        minimumPurchase: 100,
        maximumDiscount: 50,
        usageLimit: 500,
        usedCount: 42,
        perUserLimit: 2,
        validFrom: new Date(),
        validUntil: new Date(),
        isActive: true,
        createdAt: new Date(),
      };

      const serialized = serializeCouponItems([row]);
      expect(serialized).toHaveLength(1);
      expect(serialized[0].code).toBe("SAVE20");
      expect(serialized[0].usedCount).toBe(42);
    });

    it("serializes valid coupon usage items", () => {
      const usageRow = {
        id: validUuid,
        userName: "John Doe",
        userEmail: "john@example.com",
        usedAt: new Date(),
      };

      const serialized = serializeCouponUsages([usageRow]);
      expect(serialized).toHaveLength(1);
      expect(serialized[0].userName).toBe("John Doe");
    });
  });
});
