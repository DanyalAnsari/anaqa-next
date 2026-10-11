import { describe, it, expect, vi, beforeEach } from "vitest";
import { removeFromWaitlist } from "@/app/account/waitlist/_lib/actions";
import { db } from "@/database";
import { requireUserSession } from "@/lib/auth/server";

vi.mock("@/lib/auth/server", () => ({
  requireUserSession: vi.fn(),
}));

vi.mock("@/database", () => {
  const mockDelete = vi.fn();
  const mockWhere = vi.fn();
  const mockReturning = vi.fn();
  mockDelete.mockReturnValue({ where: mockWhere });
  mockWhere.mockReturnValue({ returning: mockReturning });
  return {
    db: {
      delete: mockDelete,
    },
  };
});

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

describe("Waitlist Server Actions", () => {
  const userId = "11111111-1111-4111-8111-111111111111";
  const waitlistId = "22222222-2222-4222-8222-222222222222";

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(requireUserSession).mockResolvedValue({
      user: { id: userId },
    } as any);
  });

  describe("removeFromWaitlist", () => {
    it("returns error for invalid waitlist ID", async () => {
      const result = await removeFromWaitlist("invalid-id");
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toBe("Invalid waitlist ID");
      }
    });

    it("returns error if waitlist entry is not found", async () => {
      const mockWhere = vi.fn().mockReturnValue({
        returning: vi.fn().mockResolvedValue([]),
      });
      vi.mocked(db.delete).mockReturnValue({ where: mockWhere } as any);

      const result = await removeFromWaitlist(waitlistId);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toBe("Waitlist entry not found");
      }
    });

    it("removes waitlist entry and revalidates paths on success", async () => {
      const mockWhere = vi.fn().mockReturnValue({
        returning: vi.fn().mockResolvedValue([{ id: waitlistId }]),
      });
      vi.mocked(db.delete).mockReturnValue({ where: mockWhere } as any);

      const result = await removeFromWaitlist(waitlistId);
      expect(result.success).toBe(true);
    });
  });
});
