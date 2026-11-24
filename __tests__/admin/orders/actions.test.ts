import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  updateOrderStatus,
  updateAdminNote,
} from "@/app/admin/orders/_lib/actions";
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
    select: vi.fn(),
    transaction: vi.fn(),
    update: vi.fn(),
  },
}));

describe("Admin Orders Server Actions", () => {
  const validOrderId = "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11";

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(requireAdmin).mockResolvedValue({
      user: { id: "admin-1", role: "admin" },
      session: { id: "session-1" },
    } as any);
  });

  describe("updateOrderStatus", () => {
    it("updates status according to valid transitions", async () => {
      const mockSelect = vi.fn().mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            limit: vi.fn().mockReturnValue({
              for: vi.fn().mockResolvedValue([{ status: "pending" }]),
            }),
          }),
        }),
      });

      const mockTx = {
        select: mockSelect,
        update: vi.fn().mockReturnValue({
          set: vi.fn().mockReturnValue({
            where: vi.fn().mockReturnValue({
              returning: vi.fn().mockResolvedValue([{ id: validOrderId }]),
            }),
          }),
        }),
        insert: vi.fn().mockReturnValue({
          values: vi.fn().mockResolvedValue([]),
        }),
      };

      vi.mocked(db.transaction).mockImplementation(async (cb: any) => {
        return cb(mockTx);
      });

      const result = await updateOrderStatus({
        orderId: validOrderId,
        status: "confirmed",
        note: "Payment verified",
      });

      expect(result.success).toBe(true);
      expect(mockTx.update).toHaveBeenCalled();
      expect(mockTx.insert).toHaveBeenCalled();
    });

    it("rejects illegal transitions", async () => {
      const mockSelect = vi.fn().mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            limit: vi.fn().mockReturnValue({
              for: vi.fn().mockResolvedValue([{ status: "pending" }]),
            }),
          }),
        }),
      });
      vi.mocked(db.transaction).mockImplementation(async (cb: any) =>
        cb({ select: mockSelect }),
      );

      const result = await updateOrderStatus({
        orderId: validOrderId,
        status: "delivered", // pending cannot jump directly to delivered
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain("Cannot transition from pending to delivered");
      }
    });

    it("fails with validation error on invalid UUID", async () => {
      const result = await updateOrderStatus({
        orderId: "invalid-id",
        status: "confirmed",
      });

      expect(result.success).toBe(false);
    });
  });

  describe("updateAdminNote", () => {
    it("updates admin note successfully", async () => {
      const mockUpdate = vi.fn().mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            returning: vi.fn().mockResolvedValue([{ id: validOrderId }]),
          }),
        }),
      });
      (db as any).update = mockUpdate;

      const result = await updateAdminNote({
        orderId: validOrderId,
        note: "Verified VIP customer discount",
      });

      expect(result.success).toBe(true);
    });

    it("fails on invalid UUID", async () => {
      const result = await updateAdminNote({
        orderId: "invalid-id",
        note: "Note",
      });

      expect(result.success).toBe(false);
    });
  });
});
