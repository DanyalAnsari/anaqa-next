import { describe, it, expect, vi, beforeEach } from "vitest";
import { verifySession, getCurrentUser } from "@/lib/auth/dal";
import { getServerSession } from "@/lib/auth/server";

vi.mock("@/lib/auth/server", () => ({
  getServerSession: vi.fn(),
  requireUserSession: vi.fn(),
}));

describe("Data Access Layer (DAL)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("verifySession", () => {
    it("returns unauthenticated state when session is null", async () => {
      vi.mocked(getServerSession).mockResolvedValue(null);

      const result = await verifySession();
      expect(result).toEqual({ isAuth: false, userId: null, role: null });
    });

    it("returns authenticated state and session data", async () => {
      vi.mocked(getServerSession).mockResolvedValue({
        user: { id: "usr-100", email: "user@example.com", role: "customer" },
        session: { id: "sess-1" },
      } as any);

      const result = await verifySession();
      expect(result).toEqual({
        isAuth: true,
        userId: "usr-100",
        role: "customer",
      });
    });
  });

  describe("getCurrentUser", () => {
    it("returns null if no session exists", async () => {
      vi.mocked(getServerSession).mockResolvedValue(null);

      const user = await getCurrentUser();
      expect(user).toBeNull();
    });

    it("returns sanitized UserDTO when session exists", async () => {
      vi.mocked(getServerSession).mockResolvedValue({
        user: {
          id: "usr-100",
          name: "John Smith",
          email: "john@example.com",
          emailVerified: true,
          role: "admin",
        },
        session: { id: "sess-1" },
      } as any);

      const user = await getCurrentUser();
      expect(user).toEqual({
        id: "usr-100",
        name: "John Smith",
        email: "john@example.com",
        emailVerified: true,
        role: "admin",
      });
    });
  });
});
