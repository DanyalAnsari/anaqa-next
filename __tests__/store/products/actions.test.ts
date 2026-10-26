import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  addToWishlist,
  joinWaitlist,
  submitReview,
} from "@/app/(store)/products/[slug]/_lib/actions";
import { verifySession, getCurrentUser } from "@/lib/auth/dal";
import { db } from "@/database";
import { revalidatePath } from "next/cache";

vi.mock("@/lib/auth/dal", () => ({
  verifySession: vi.fn(),
  getCurrentUser: vi.fn(),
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

describe("Store Products Server Actions", () => {
  const mockUserId = "11111111-1111-4111-8111-111111111111";
  const mockProductId = "22222222-2222-4222-8222-222222222222";

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("addToWishlist", () => {
    it("returns error for invalid product ID", async () => {
      const result = await addToWishlist("not-a-uuid");
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toBe("Invalid product ID");
      }
    });

    it("returns error when unauthenticated", async () => {
      vi.mocked(verifySession).mockResolvedValue({ isAuth: false, userId: null, role: null });
      const result = await addToWishlist(mockProductId);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toMatch(/sign in/i);
      }
    });

    it("returns error if already in wishlist", async () => {
      vi.mocked(verifySession).mockResolvedValue({
        isAuth: true,
        userId: mockUserId,
        role: "customer",
      });

      const selectChain = {
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue([{ userId: mockUserId }]),
      };
      vi.mocked(db.select).mockReturnValue(selectChain as any);

      const result = await addToWishlist(mockProductId);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toBe("Already in your wishlist");
      }
    });

    it("adds product to wishlist successfully", async () => {
      vi.mocked(verifySession).mockResolvedValue({
        isAuth: true,
        userId: mockUserId,
        role: "customer",
      });

      const selectChain = {
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue([]),
      };
      vi.mocked(db.select).mockReturnValue(selectChain as any);

      const insertChain = {
        values: vi.fn().mockResolvedValue({}),
      };
      vi.mocked(db.insert).mockReturnValue(insertChain as any);

      const result = await addToWishlist(mockProductId);
      expect(result.success).toBe(true);
      expect(revalidatePath).toHaveBeenCalledWith("/account/wishlist");
    });
  });

  describe("joinWaitlist", () => {
    it("returns error for invalid waitlist parameters", async () => {
      const result = await joinWaitlist("not-a-uuid", "");
      expect(result.success).toBe(false);
    });

    it("returns error when unauthenticated", async () => {
      vi.mocked(getCurrentUser).mockResolvedValue(null);
      const result = await joinWaitlist(mockProductId, "L");
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toMatch(/sign in/i);
      }
    });

    it("returns error if user already on waitlist for size", async () => {
      vi.mocked(getCurrentUser).mockResolvedValue({
        id: mockUserId,
        email: "user@example.com",
        name: "Test User",
        role: "customer",
        emailVerified: true,
        image: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any);

      const selectChain = {
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue([{ id: "waitlist-1" }]),
      };
      vi.mocked(db.select).mockReturnValue(selectChain as any);

      const result = await joinWaitlist(mockProductId, "L");
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toMatch(/already on the waitlist/i);
      }
    });

    it("adds to waitlist successfully", async () => {
      vi.mocked(getCurrentUser).mockResolvedValue({
        id: mockUserId,
        email: "user@example.com",
        name: "Test User",
        role: "customer",
        emailVerified: true,
        image: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any);

      const selectChain = {
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue([]),
      };
      vi.mocked(db.select).mockReturnValue(selectChain as any);

      const insertChain = {
        values: vi.fn().mockResolvedValue({}),
      };
      vi.mocked(db.insert).mockReturnValue(insertChain as any);

      const result = await joinWaitlist(mockProductId, "L");
      expect(result.success).toBe(true);
      expect(revalidatePath).toHaveBeenCalledWith("/account/waitlist");
    });
  });

  describe("submitReview", () => {
    const validReview = {
      rating: 5,
      title: "Exquisite Silk Quality",
      comment: "The drape and embroidery exceeded all expectations. Absolutely breathtaking.",
    };

    it("returns validation error for out-of-range rating", async () => {
      const result = await submitReview(mockProductId, {
        ...validReview,
        rating: 6,
      });
      expect(result.success).toBe(false);
    });

    it("returns error when unauthenticated", async () => {
      vi.mocked(verifySession).mockResolvedValue({ isAuth: false, userId: null, role: null });
      const result = await submitReview(mockProductId, validReview);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toMatch(/sign in/i);
      }
    });

    it("returns error if user already reviewed the product", async () => {
      vi.mocked(verifySession).mockResolvedValue({
        isAuth: true,
        userId: mockUserId,
        role: "customer",
      });

      const selectChain = {
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue([{ id: "rev-1" }]),
      };
      vi.mocked(db.select).mockReturnValue(selectChain as any);

      const result = await submitReview(mockProductId, validReview);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toMatch(/already reviewed/i);
      }
    });

    it("submits review successfully with verified purchase status", async () => {
      vi.mocked(verifySession).mockResolvedValue({
        isAuth: true,
        userId: mockUserId,
        role: "customer",
      });

      const existingReviewCheck = {
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue([]),
      };
      const purchaseCheck = {
        from: vi.fn().mockReturnThis(),
        innerJoin: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue([{ id: "item-1" }]),
      };

      vi.mocked(db.select)
        .mockReturnValueOnce(existingReviewCheck as any)
        .mockReturnValueOnce(purchaseCheck as any);

      const insertChain = {
        values: vi.fn().mockResolvedValue({}),
      };
      vi.mocked(db.insert).mockReturnValue(insertChain as any);

      const result = await submitReview(mockProductId, validReview);
      expect(result.success).toBe(true);
      expect(insertChain.values).toHaveBeenCalledWith(
        expect.objectContaining({
          isVerifiedPurchase: true,
          isApproved: false,
          rating: 5,
        }),
      );
      expect(revalidatePath).toHaveBeenCalledWith("/products/[slug]", "page");
      expect(revalidatePath).toHaveBeenCalledWith("/account/reviews");
    });
  });
});
