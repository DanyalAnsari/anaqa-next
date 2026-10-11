import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { AccountSidebar } from "@/app/account/_components/account-sidebar";
import { AccountSidebarSkeleton } from "@/app/account/_components/account-sidebar-skeleton";
import { requireUserSession } from "@/lib/auth/server";

vi.mock("@/lib/auth/server", () => ({
  requireUserSession: vi.fn(),
}));

vi.mock("@/app/account/_components/account-nav", () => ({
  AccountNav: () => <nav data-testid="account-nav">Account Navigation</nav>,
}));

vi.mock("@/components/layout/sign-out-button", () => ({
  SignOutButton: () => <button data-testid="sign-out-button">Sign Out</button>,
}));

describe("AccountSidebar Components", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("AccountSidebar", () => {
    it("renders user information, avatar fallback, and verified badge for verified user", async () => {
      vi.mocked(requireUserSession).mockResolvedValue({
        user: {
          id: "u1",
          name: "Danyal Ansari",
          email: "danyal@example.com",
          emailVerified: true,
          image: null,
          role: "customer",
          createdAt: new Date(),
          updatedAt: new Date(),
          banned: false,
          banReason: null,
          banExpires: null,
          phone: null,
          orderUpdates: true,
        },
        session: {} as any,
      });

      const sidebar = await AccountSidebar();
      render(sidebar);

      expect(requireUserSession).toHaveBeenCalledWith("/auth/sign-in");
      expect(screen.getByText("Danyal Ansari")).toBeInTheDocument();
      expect(screen.getByText("danyal@example.com")).toBeInTheDocument();
      expect(screen.getByText("D")).toBeInTheDocument(); // initial
      expect(screen.getByText("Verified")).toBeInTheDocument();
      expect(screen.getByTestId("account-nav")).toBeInTheDocument();
      expect(screen.getByTestId("sign-out-button")).toBeInTheDocument();
    });

    it("renders fallback initial 'U' and omits verified badge when user has null name and unverified email", async () => {
      vi.mocked(requireUserSession).mockResolvedValue({
        user: {
          id: "u2",
          name: null as any,
          email: "guest@example.com",
          emailVerified: false,
          image: null,
          role: "customer",
          createdAt: new Date(),
          updatedAt: new Date(),
          banned: false,
          banReason: null,
          banExpires: null,
          phone: null,
          orderUpdates: false,
        },
        session: {} as any,
      });

      const sidebar = await AccountSidebar();
      render(sidebar);

      expect(screen.getByText("User")).toBeInTheDocument();
      expect(screen.getByText("guest@example.com")).toBeInTheDocument();
      expect(screen.getByText("U")).toBeInTheDocument();
      expect(screen.queryByText("Verified")).not.toBeInTheDocument();
    });
  });

  describe("AccountSidebarSkeleton", () => {
    it("renders the sidebar loading skeleton placeholders", () => {
      const { container } = render(<AccountSidebarSkeleton />);
      expect(container.querySelectorAll(".animate-pulse").length).toBeGreaterThan(0);
    });
  });
});
