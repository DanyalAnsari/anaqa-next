import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  updateReview,
  deleteReview,
} from "@/app/account/reviews/_lib/actions";
import { requireUserSession } from "@/lib/auth/server";
import { db } from "@/database";
import { getReviewById } from "@/app/account/reviews/_lib/queries";

vi.mock("@/lib/auth/server", () => ({
  requireUserSession: vi.fn(),
}));

vi.mock("@/database", () => ({
  db: {
    select: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
}));

vi.mock("@/app/account/reviews/_lib/queries", () => ({
  getReviewById: vi.fn(),
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

describe("Review Server Actions", () => {
  const userId = "a1b2c3d4-e5f6-4a8b-8c0d-1e2f3a4b5c6d";
  const reviewId = "b1b2c3d4-e5f6-4a8b-8c0d-1e2f3a4b5c6d";
  const productId = "c1b2c3d4-e5f6-4a8b-8c0d-1e2f3a4b5c6d";

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(requireUserSession).mockResolvedValue({
      user: { id: userId } as any,
      session: {} as any,
    });
  });

  describe("updateReview", () => {
    it("updates a review successfully and recalculates rating", async () => {
      vi.mocked(getReviewById).mockResolvedValue({
        id: reviewId,
        productId,
        productSlug: "luxury-abaya",
      });

      const mockUpdate = {
        set: vi.fn().mockReturnThis(),
        where: vi.fn().mockResolvedValue(undefined),
      };
      vi.mocked(db.update).mockReturnValue(mockUpdate as any);

      const mockSelectStats = {
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockResolvedValue([{ avgRating: 4.5, count: 10 }]),
      };
      vi.mocked(db.select).mockReturnValue(mockSelectStats as any);

      const result = await updateReview(reviewId, {
        rating: 4,
        title: "Updated Title",
        comment: "Updated detailed comment for testing.",
      });

      expect(result).toEqual({ success: true });
      expect(db.update).toHaveBeenCalled();
    });

    it("returns error for invalid UUID", async () => {
      const result = await updateReview("invalid-id", {
        rating: 4,
        title: "Updated Title",
        comment: "Updated detailed comment for testing.",
      });

      expect(result).toEqual({ success: false, error: "Invalid review ID" });
    });

    it("returns error if review not found or user lacks ownership", async () => {
      vi.mocked(getReviewById).mockResolvedValue(null);

      const result = await updateReview(reviewId, {
        rating: 4,
        title: "Updated Title",
        comment: "Updated detailed comment for testing.",
      });

      expect(result).toEqual({ success: false, error: "Review not found" });
    });
  });

  describe("deleteReview", () => {
    it("deletes a review successfully and recalculates rating", async () => {
      vi.mocked(getReviewById).mockResolvedValue({
        id: reviewId,
        productId,
        productSlug: "luxury-abaya",
      });

      const mockDelete = {
        where: vi.fn().mockResolvedValue(undefined),
      };
      vi.mocked(db.delete).mockReturnValue(mockDelete as any);

      const mockUpdate = {
        set: vi.fn().mockReturnThis(),
        where: vi.fn().mockResolvedValue(undefined),
      };
      vi.mocked(db.update).mockReturnValue(mockUpdate as any);

      const mockSelectStats = {
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockResolvedValue([{ avgRating: 0, count: 0 }]),
      };
      vi.mocked(db.select).mockReturnValue(mockSelectStats as any);

      const result = await deleteReview(reviewId);
      expect(result).toEqual({ success: true });
      expect(db.delete).toHaveBeenCalled();
    });

    it("returns error if review to delete not found", async () => {
      vi.mocked(getReviewById).mockResolvedValue(null);

      const result = await deleteReview(reviewId);
      expect(result).toEqual({ success: false, error: "Review not found" });
    });
  });
});
