import { describe, it, expect, vi, beforeEach } from "vitest";
import { sendNewsletter } from "@/app/admin/settings/_lib/actions";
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
  },
}));

describe("Issue N12: Newsletter allSettled with success and failure counts", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(requireAdmin).mockResolvedValue({
      user: { id: "admin-1", role: "admin" },
      session: { id: "session-1" },
    } as any);
  });

  it("does not abort on one failure, attempts all recipients, and returns both sent and failed counts", async () => {
    const mockSelect = vi.fn().mockReturnValue({
      from: vi.fn().mockReturnValue({
        where: vi.fn().mockResolvedValue([
          { email: "user1@example.com" },
          { email: "fail@example.com" },
          { email: "user2@example.com" },
        ]),
      }),
    });
    (db as any).select = mockSelect;

    vi.mocked(sendNewsletterEmail).mockImplementation(async (email) => {
      if (email === "fail@example.com") {
        throw new Error("SMTP delivery failed");
      }
      return { success: true } as any;
    });

    const result = await sendNewsletter({
      subject: "Test Broadcast",
      content: "Hello everyone!",
    });

    // All 3 subscribers must be attempted (no abort on failure)
    expect(sendNewsletterEmail).toHaveBeenCalledTimes(3);

    // Must return success with both counts
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual({
        sent: 2,
        failed: 1,
      });
    }
  });
});
