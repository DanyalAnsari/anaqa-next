import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  markNotified,
  deleteWaitlistEntry,
} from "@/app/admin/waitlist/_lib/actions";
import { requireAdmin } from "@/lib/auth/server";
import { db } from "@/database";

vi.mock("@/lib/auth/server", () => ({
  requireAdmin: vi.fn(),
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/database", () => ({
  db: {
    update: vi.fn(),
    delete: vi.fn(),
  },
}));

describe("Admin Waitlist Server Actions", () => {
  const validWaitlistId = "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11";

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(requireAdmin).mockResolvedValue({
      user: { id: "admin-1", role: "admin" },
      session: { id: "session-1" },
    } as any);
  });

  describe("markNotified", () => {
    it("marks entry as notified successfully", async () => {
      const mockUpdate = vi.fn().mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            returning: vi.fn().mockResolvedValue([{ id: validWaitlistId }]),
          }),
        }),
      });
      (db as any).update = mockUpdate;

      const result = await markNotified(validWaitlistId);
      expect(result.success).toBe(true);
    });

    it("fails on invalid UUID", async () => {
      const result = await markNotified("invalid-id");
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain("Invalid waitlist ID");
      }
    });
  });

  describe("deleteWaitlistEntry", () => {
    it("deletes waitlist entry successfully", async () => {
      const mockDelete = vi.fn().mockReturnValue({
        where: vi.fn().mockResolvedValue([]),
      });
      (db as any).delete = mockDelete;

      const result = await deleteWaitlistEntry(validWaitlistId);
      expect(result.success).toBe(true);
    });

    it("fails on invalid UUID", async () => {
      const result = await deleteWaitlistEntry("invalid-id");
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain("Invalid waitlist ID");
      }
    });
  });
});
