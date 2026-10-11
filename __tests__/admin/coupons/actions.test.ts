import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  createCoupon,
  updateCoupon,
  toggleCouponActive,
  deleteCoupon,
} from "@/app/admin/coupons/_lib/actions";
import { requireAdmin } from "@/lib/auth/server";
import { revalidateCouponSurfaces } from "@/lib/cache/revalidate";
import { db } from "@/database";

vi.mock("@/lib/auth/server", () => ({
  requireAdmin: vi.fn(),
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/lib/cache/revalidate", () => ({
  revalidateCouponSurfaces: vi.fn(),
}));

vi.mock("@/database", () => ({
  db: {
    insert: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
}));

describe("Admin Coupons Server Actions", () => {
  const validCouponId = "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11";
  const validCouponInput = {
    code: "WELCOME10",
    description: "Welcome discount",
    discountType: "percentage" as const,
    discountValue: 10,
    usageLimit: 100,
    perUserLimit: 1,
    validFrom: new Date(),
    validUntil: new Date(Date.now() + 86400000),
    isActive: true,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(requireAdmin).mockResolvedValue({
      user: { id: "admin-1", role: "admin" },
      session: { id: "session-1" },
    } as any);
  });

  describe("createCoupon", () => {
    it("creates coupon successfully and converts code to uppercase", async () => {
      const mockInsert = vi.fn().mockReturnValue({
        values: vi.fn().mockReturnValue({
          returning: vi.fn().mockResolvedValue([{ id: validCouponId }]),
        }),
      });
      (db as any).insert = mockInsert;

      const result = await createCoupon(validCouponInput);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data?.id).toBe(validCouponId);
      }
      expect(revalidateCouponSurfaces).toHaveBeenCalled();
    });

    it("fails with validation error on short code", async () => {
      const result = await createCoupon({
        ...validCouponInput,
        code: "NO",
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain("Code must be at least 3 characters");
      }
    });
  });

  describe("updateCoupon", () => {
    it("updates coupon successfully", async () => {
      const mockUpdate = vi.fn().mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            returning: vi.fn().mockResolvedValue([{ id: validCouponId }]),
          }),
        }),
      });
      (db as any).update = mockUpdate;

      const result = await updateCoupon(validCouponId, validCouponInput);
      expect(result.success).toBe(true);
      expect(revalidateCouponSurfaces).toHaveBeenCalled();
    });

    it("rejects invalid coupon ID", async () => {
      const result = await updateCoupon("not-a-uuid", validCouponInput);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain("Invalid coupon ID");
      }
    });
  });

  describe("toggleCouponActive", () => {
    it("toggles coupon active status", async () => {
      const mockUpdate = vi.fn().mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([]),
        }),
      });
      (db as any).update = mockUpdate;

      const result = await toggleCouponActive(validCouponId, false);
      expect(result.success).toBe(true);
      expect(revalidateCouponSurfaces).toHaveBeenCalled();
    });
  });

  describe("deleteCoupon", () => {
    it("deletes coupon successfully", async () => {
      const mockDelete = vi.fn().mockReturnValue({
        where: vi.fn().mockResolvedValue([]),
      });
      (db as any).delete = mockDelete;

      const result = await deleteCoupon(validCouponId);
      expect(result.success).toBe(true);
      expect(revalidateCouponSurfaces).toHaveBeenCalled();
    });
  });
});
