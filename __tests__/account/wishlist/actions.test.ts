import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  removeFromWishlist,
  clearWishlist,
} from "@/app/account/wishlist/_lib/actions";
import { db } from "@/database";
import { requireUserSession } from "@/lib/auth/server";

vi.mock("@/lib/auth/server", () => ({
  requireUserSession: vi.fn(),
}));

vi.mock("@/database", () => {
  const mockDelete = vi.fn();
  const mockWhere = vi.fn();
  mockDelete.mockReturnValue({ where: mockWhere });
  return {
    db: {
      delete: mockDelete,
    },
  };
});

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

describe("Wishlist Server Actions", () => {
  const userId = "11111111-1111-4111-8111-111111111111";
  const productId = "22222222-2222-4222-8222-222222222222";

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(requireUserSession).mockResolvedValue({
      user: { id: userId },
    } as any);
  });

  describe("removeFromWishlist", () => {
    it("returns error for invalid product ID", async () => {
      const result = await removeFromWishlist("invalid-id");
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toBe("Invalid product ID");
      }
    });

    it("removes product from wishlist and revalidates paths", async () => {
      const result = await removeFromWishlist(productId);
      expect(result.success).toBe(true);
      expect(db.delete).toHaveBeenCalled();
    });
  });

  describe("clearWishlist", () => {
    it("clears user wishlist and returns success", async () => {
      const result = await clearWishlist();
      expect(result.success).toBe(true);
      expect(db.delete).toHaveBeenCalled();
    });
  });
});
