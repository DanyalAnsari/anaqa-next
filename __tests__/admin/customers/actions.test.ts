import { describe, it, expect, vi, beforeEach } from "vitest";
import { updateCustomerRole } from "@/app/admin/customers/_lib/actions";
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
  },
}));

describe("Admin Customers Server Actions", () => {
  const validUserId = "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11";

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(requireAdmin).mockResolvedValue({
      user: { id: "admin-1", role: "admin" },
      session: { id: "session-1" },
    } as any);
  });

  describe("updateCustomerRole", () => {
    it("updates customer role to admin successfully", async () => {
      const mockUpdate = vi.fn().mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            returning: vi.fn().mockResolvedValue([{ id: validUserId }]),
          }),
        }),
      });
      (db as any).update = mockUpdate;

      const result = await updateCustomerRole({
        userId: validUserId,
        role: "admin",
      });

      expect(result.success).toBe(true);
    });

    it("fails with validation error on invalid role", async () => {
      const result = await updateCustomerRole({
        userId: validUserId,
        role: "moderator" as any,
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toMatch(/Invalid option/);
      }
    });

    it("fails with validation error on non-UUID user id", async () => {
      const result = await updateCustomerRole({
        userId: "invalid-id",
        role: "admin",
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toMatch(/Invalid identifier/);
      }
    });
  });
});
