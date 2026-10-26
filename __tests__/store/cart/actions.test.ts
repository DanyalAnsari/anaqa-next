import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  addToCart,
  updateCartItemQuantity,
  removeCartItem,
  clearCart,
  applyCoupon,
  removeCoupon,
} from "@/app/(store)/cart/_lib/actions";
import { verifySession } from "@/lib/auth/dal";
import { db } from "@/database";
import { revalidatePath } from "next/cache";

vi.mock("@/lib/auth/dal", () => ({
  verifySession: vi.fn(),
}));

vi.mock("@/database", () => {
  const mockDb: any = {
    select: vi.fn(),
    insert: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  };
  return { db: mockDb };
});

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

describe("Store Cart Server Actions", () => {
  const mockUserId = "a1111111-1111-4111-8111-111111111111";
  const mockProductId = "b2222222-2222-4222-8222-222222222222";
  const mockVariantId = "c3333333-3333-4333-8333-333333333333";
  const mockCartId = "d4444444-4444-4444-8444-444444444444";
  const mockCartItemId = "e5555555-5555-4555-8555-555555555555";

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("addToCart", () => {
    it("returns error for invalid input", async () => {
      const result = await addToCart("invalid-id", "M", 0);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toBeDefined();
      }
    });

    it("returns error if user is not signed in", async () => {
      vi.mocked(verifySession).mockResolvedValue({ isAuth: false, userId: null, role: null });

      const result = await addToCart(mockProductId, "M", 1);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toMatch(/sign in/i);
      }
    });

    it("returns error if product variant is not found", async () => {
      vi.mocked(verifySession).mockResolvedValue({
        isAuth: true,
        userId: mockUserId,
        role: "customer",
      });

      const selectChain = {
        from: vi.fn().mockReturnThis(),
        innerJoin: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue([]),
      };
      vi.mocked(db.select).mockReturnValue(selectChain as any);

      const result = await addToCart(mockProductId, "M", 1);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toBe("Product variant is unavailable");
      }
    });

    it("inserts new cart item and revalidates paths when variant is available", async () => {
      vi.mocked(verifySession).mockResolvedValue({
        isAuth: true,
        userId: mockUserId,
        role: "customer",
      });

      // Call 1: variant lookup
      const variantSelectChain = {
        from: vi.fn().mockReturnThis(),
        innerJoin: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue([
          { id: mockVariantId, price: "120.00", stock: 10 },
        ]),
      };

      // Call 2: getUserCart
      const userCartSelectChain = {
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue([{ id: mockCartId }]),
      };

      // Call 3: existing cart item check
      const existingItemSelectChain = {
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue([]),
      };

      vi.mocked(db.select)
        .mockReturnValueOnce(variantSelectChain as any)
        .mockReturnValueOnce(userCartSelectChain as any)
        .mockReturnValueOnce(existingItemSelectChain as any);

      const insertCartChain = {
        values: vi.fn().mockReturnThis(),
        onConflictDoNothing: vi.fn().mockResolvedValue({}),
      };
      const insertItemChain = {
        values: vi.fn().mockReturnThis(),
        returning: vi.fn().mockResolvedValue([{ id: mockCartItemId }]),
      };

      vi.mocked(db.insert)
        .mockReturnValueOnce(insertCartChain as any)
        .mockReturnValueOnce(insertItemChain as any);

      const result = await addToCart(mockProductId, "M", 2);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.itemId).toBe(mockCartItemId);
      }
      expect(revalidatePath).toHaveBeenCalledWith("/cart");
    });
  });

  describe("updateCartItemQuantity", () => {
    it("returns error for invalid quantity", async () => {
      const result = await updateCartItemQuantity(mockCartItemId, -1);
      expect(result.success).toBe(false);
    });

    it("returns error if user not logged in", async () => {
      vi.mocked(verifySession).mockResolvedValue({ isAuth: false, userId: null, role: null });
      const result = await updateCartItemQuantity(mockCartItemId, 2);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toMatch(/sign in/i);
      }
    });

    it("returns error if requested quantity exceeds stock", async () => {
      vi.mocked(verifySession).mockResolvedValue({
        isAuth: true,
        userId: mockUserId,
        role: "customer",
      });

      const cartSelectChain = {
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue([{ id: mockCartId }]),
      };
      const itemSelectChain = {
        from: vi.fn().mockReturnThis(),
        innerJoin: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue([{ id: mockCartItemId, stock: 3 }]),
      };

      vi.mocked(db.select)
        .mockReturnValueOnce(cartSelectChain as any)
        .mockReturnValueOnce(itemSelectChain as any);

      const result = await updateCartItemQuantity(mockCartItemId, 5);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toMatch(/available in stock/i);
      }
    });

    it("successfully updates quantity when in stock", async () => {
      vi.mocked(verifySession).mockResolvedValue({
        isAuth: true,
        userId: mockUserId,
        role: "customer",
      });

      const cartSelectChain = {
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue([{ id: mockCartId }]),
      };
      const itemSelectChain = {
        from: vi.fn().mockReturnThis(),
        innerJoin: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue([{ id: mockCartItemId, stock: 10 }]),
      };

      vi.mocked(db.select)
        .mockReturnValueOnce(cartSelectChain as any)
        .mockReturnValueOnce(itemSelectChain as any);

      const updateChain = {
        set: vi.fn().mockReturnThis(),
        where: vi.fn().mockResolvedValue({}),
      };
      vi.mocked(db.update).mockReturnValue(updateChain as any);

      const result = await updateCartItemQuantity(mockCartItemId, 3);
      expect(result.success).toBe(true);
      expect(revalidatePath).toHaveBeenCalledWith("/cart");
    });
  });

  describe("removeCartItem", () => {
    it("returns error for invalid item ID", async () => {
      const result = await removeCartItem("invalid-id");
      expect(result.success).toBe(false);
    });

    it("successfully deletes cart item", async () => {
      vi.mocked(verifySession).mockResolvedValue({
        isAuth: true,
        userId: mockUserId,
        role: "customer",
      });

      const cartSelectChain = {
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue([{ id: mockCartId }]),
      };
      vi.mocked(db.select).mockReturnValue(cartSelectChain as any);

      const deleteChain = {
        where: vi.fn().mockResolvedValue({}),
      };
      vi.mocked(db.delete).mockReturnValue(deleteChain as any);

      const result = await removeCartItem(mockCartItemId);
      expect(result.success).toBe(true);
      expect(revalidatePath).toHaveBeenCalledWith("/cart");
    });
  });

  describe("clearCart", () => {
    it("returns error if unauthenticated", async () => {
      vi.mocked(verifySession).mockResolvedValue({ isAuth: false, userId: null, role: null });
      const result = await clearCart();
      expect(result.success).toBe(false);
    });

    it("successfully clears user cart", async () => {
      vi.mocked(verifySession).mockResolvedValue({
        isAuth: true,
        userId: mockUserId,
        role: "customer",
      });

      const cartSelectChain = {
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue([{ id: mockCartId }]),
      };
      vi.mocked(db.select).mockReturnValue(cartSelectChain as any);

      const deleteChain = {
        where: vi.fn().mockResolvedValue({}),
      };
      vi.mocked(db.delete).mockReturnValue(deleteChain as any);

      const result = await clearCart();
      expect(result.success).toBe(true);
      expect(revalidatePath).toHaveBeenCalledWith("/cart");
    });
  });

  describe("applyCoupon & removeCoupon", () => {
    it("fails with invalid coupon code formatting", async () => {
      const result = await applyCoupon("a");
      expect(result.success).toBe(false);
    });

    it("applies valid coupon when active and under limits", async () => {
      vi.mocked(verifySession).mockResolvedValue({
        isAuth: true,
        userId: mockUserId,
        role: "customer",
      });

      const couponSelectChain = {
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue([
          {
            id: "coupon-1",
            code: "WELCOME10",
            usedCount: 5,
            usageLimit: 100,
            perUserLimit: 1,
          },
        ]),
      };
      const usageSelectChain = {
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockResolvedValue([]),
      };

      vi.mocked(db.select)
        .mockReturnValueOnce(couponSelectChain as any)
        .mockReturnValueOnce(usageSelectChain as any);

      const updateChain = {
        set: vi.fn().mockReturnThis(),
        where: vi.fn().mockResolvedValue({}),
      };
      vi.mocked(db.update).mockReturnValue(updateChain as any);

      const result = await applyCoupon("WELCOME10");
      expect(result.success).toBe(true);
      expect(revalidatePath).toHaveBeenCalledWith("/cart");
    });

    it("removes coupon successfully", async () => {
      vi.mocked(verifySession).mockResolvedValue({
        isAuth: true,
        userId: mockUserId,
        role: "customer",
      });

      const updateChain = {
        set: vi.fn().mockReturnThis(),
        where: vi.fn().mockResolvedValue({}),
      };
      vi.mocked(db.update).mockReturnValue(updateChain as any);

      const result = await removeCoupon();
      expect(result.success).toBe(true);
      expect(revalidatePath).toHaveBeenCalledWith("/cart");
    });
  });
});
