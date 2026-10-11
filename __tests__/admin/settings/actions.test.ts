import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  sendNewsletter,
  unsubscribeUser,
  resubscribeUser,
  deleteSubscriber,
} from "@/app/admin/settings/_lib/actions";
import { requireAdmin } from "@/lib/auth/server";
import { sendNewsletterEmail } from "@/lib/mail";
import { db } from "@/database";

vi.mock("@/lib/auth/server", () => ({
  requireAdmin: vi.fn(),
}));

vi.mock("@/lib/mail", () => ({
  sendNewsletterEmail: vi.fn(),
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/database", () => ({
  db: {
    select: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
}));

describe("Admin Settings Server Actions", () => {
  const validSubscriberId = "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11";

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(requireAdmin).mockResolvedValue({
      user: { id: "admin-1", role: "admin" },
      session: { id: "session-1" },
    } as any);
  });

  describe("sendNewsletter", () => {
    it("sends newsletter to active subscribers in batches", async () => {
      const mockSelect = vi.fn().mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([
            { email: "sub1@example.com" },
            { email: "sub2@example.com" },
          ]),
        }),
      });
      (db as any).select = mockSelect;

      const result = await sendNewsletter({
        subject: "Summer Drop",
        content: "New items are in stock now!",
      });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data?.sent).toBe(2);
      }
      expect(sendNewsletterEmail).toHaveBeenCalledTimes(2);
    });

    it("returns error if no active subscribers found", async () => {
      const mockSelect = vi.fn().mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([]),
        }),
      });
      (db as any).select = mockSelect;

      const result = await sendNewsletter({
        subject: "Summer Drop",
        content: "New items are in stock now!",
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain("No active subscribers");
      }
    });
  });

  describe("unsubscribeUser", () => {
    it("marks subscriber as inactive", async () => {
      const mockUpdate = vi.fn().mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            returning: vi.fn().mockResolvedValue([{ id: validSubscriberId }]),
          }),
        }),
      });
      (db as any).update = mockUpdate;

      const result = await unsubscribeUser(validSubscriberId);
      expect(result.success).toBe(true);
    });

    it("fails on invalid UUID", async () => {
      const result = await unsubscribeUser("invalid-id");
      expect(result.success).toBe(false);
    });
  });

  describe("resubscribeUser", () => {
    it("marks subscriber as active", async () => {
      const mockUpdate = vi.fn().mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            returning: vi.fn().mockResolvedValue([{ id: validSubscriberId }]),
          }),
        }),
      });
      (db as any).update = mockUpdate;

      const result = await resubscribeUser(validSubscriberId);
      expect(result.success).toBe(true);
    });
  });

  describe("deleteSubscriber", () => {
    it("deletes subscriber record", async () => {
      const mockDelete = vi.fn().mockReturnValue({
        where: vi.fn().mockResolvedValue([]),
      });
      (db as any).delete = mockDelete;

      const result = await deleteSubscriber(validSubscriberId);
      expect(result.success).toBe(true);
    });
  });
});
