import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  approveReview,
  rejectReview,
  deleteReview,
} from "@/app/admin/reviews/_lib/actions";
import { requireAdmin } from "@/lib/auth/server";
import { db } from "@/database";

vi.mock("@/lib/auth/server", () => ({
  requireAdmin: vi.fn(),
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
}));

vi.mock("@/database", () => ({
  db: {
    select: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
}));

describe("Admin Reviews Server Actions", () => {
  const validReviewId = "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11";
  const validProductId = "b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22";

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(requireAdmin).mockResolvedValue({
      user: { id: "admin-1", role: "admin" },
      session: { id: "session-1" },
    } as any);
  });

  describe("approveReview", () => {
    it("approves review and recalculates product rating", async () => {
      // First select is getReviewProductId, second select is recalculateProductRating stats
      const mockSelect = vi
        .fn()
        .mockReturnValueOnce({
          from: vi.fn().mockReturnValue({
            where: vi.fn().mockReturnValue({
              limit: vi.fn().mockResolvedValue([{ productId: validProductId }]),
            }),
          }),
        })
        .mockReturnValueOnce({
          from: vi.fn().mockReturnValue({
            where: vi.fn().mockResolvedValue([{ avg: 4.8, count: 10 }]),
          }),
        });
      (db as any).select = mockSelect;

      const mockUpdate = vi.fn().mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([]),
        }),
      });
      (db as any).update = mockUpdate;

      const result = await approveReview(validReviewId);
      expect(result.success).toBe(true);
      expect(mockUpdate).toHaveBeenCalledTimes(2); // review isApproved + product averageRating
    });

    it("fails on invalid UUID", async () => {
      const result = await approveReview("invalid-id");
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain("Invalid review ID");
      }
    });
  });

  describe("rejectReview", () => {
    it("rejects review successfully", async () => {
      const mockSelect = vi
        .fn()
        .mockReturnValueOnce({
          from: vi.fn().mockReturnValue({
            where: vi.fn().mockReturnValue({
              limit: vi.fn().mockResolvedValue([{ productId: validProductId }]),
            }),
          }),
        })
        .mockReturnValueOnce({
          from: vi.fn().mockReturnValue({
            where: vi.fn().mockResolvedValue([{ avg: 4.5, count: 9 }]),
          }),
        });
      (db as any).select = mockSelect;

      const mockUpdate = vi.fn().mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([]),
        }),
      });
      (db as any).update = mockUpdate;

      const result = await rejectReview(validReviewId);
      expect(result.success).toBe(true);
    });
  });

  describe("deleteReview", () => {
    it("deletes review successfully", async () => {
      const mockSelect = vi
        .fn()
        .mockReturnValueOnce({
          from: vi.fn().mockReturnValue({
            where: vi.fn().mockReturnValue({
              limit: vi.fn().mockResolvedValue([{ productId: validProductId }]),
            }),
          }),
        })
        .mockReturnValueOnce({
          from: vi.fn().mockReturnValue({
            where: vi.fn().mockResolvedValue([{ avg: 4.5, count: 9 }]),
          }),
        });
      (db as any).select = mockSelect;

      const mockDelete = vi.fn().mockReturnValue({
        where: vi.fn().mockResolvedValue([]),
      });
      (db as any).delete = mockDelete;

      const mockUpdate = vi.fn().mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([]),
        }),
      });
      (db as any).update = mockUpdate;

      const result = await deleteReview(validReviewId);
      expect(result.success).toBe(true);
      expect(mockDelete).toHaveBeenCalled();
    });
  });
});
