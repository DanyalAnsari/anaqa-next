import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AccountOverviewPage from "@/app/account/page";
import { requireUserSession } from "@/lib/auth/server";

vi.mock("@/lib/auth/server", () => ({
  requireUserSession: vi.fn(),
}));

vi.mock("@/app/account/_components/quick-links", () => ({
  QuickLinks: () => <div data-testid="quick-links">QuickLinks Component</div>,
}));

vi.mock("@/app/account/_components/recent-orders", () => ({
  RecentOrders: ({ userId }: { userId: string }) => (
    <div data-testid="recent-orders">RecentOrders for {userId}</div>
  ),
}));

vi.mock("@/app/account/_components/recent-reviews", () => ({
  RecentReviews: ({ userId }: { userId: string }) => (
    <div data-testid="recent-reviews">RecentReviews for {userId}</div>
  ),
}));

describe("AccountOverviewPage Server Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders verified user overview with formatted details and child components across tabs", async () => {
    const user = userEvent.setup();
    const mockUser = {
      id: "usr_1",
      name: "Danyal Ansari",
      email: "danyal@example.com",
      emailVerified: true,
      role: "admin",
      phone: "+966500000000",
      createdAt: new Date("2026-03-15T00:00:00Z"),
    };

    vi.mocked(requireUserSession).mockResolvedValue({
      user: mockUser as any,
      session: {} as any,
    });

    const page = await AccountOverviewPage();
    render(page);

    expect(requireUserSession).toHaveBeenCalledWith("/auth/sign-in");
    expect(
      screen.getByRole("heading", { name: "Welcome back, Danyal Ansari!" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Verified Account")).toBeInTheDocument();
    expect(screen.queryByText("Email Not Verified")).not.toBeInTheDocument();
    expect(screen.queryByText("Verify your email")).not.toBeInTheDocument();

    // Default Overview tab components
    expect(screen.getByText("Account Information")).toBeInTheDocument();
    expect(screen.getByText("danyal@example.com")).toBeInTheDocument();
    expect(screen.getByText("March 2026")).toBeInTheDocument();
    expect(screen.getByText("admin")).toBeInTheDocument();
    expect(screen.getByText("+966500000000")).toBeInTheDocument();
    expect(screen.getByTestId("quick-links")).toBeInTheDocument();

    // Switch to Activity tab
    const activityTab = screen.getByRole("tab", { name: "Activity" });
    await user.click(activityTab);

    expect(screen.getByTestId("recent-orders")).toHaveTextContent(
      "RecentOrders for usr_1",
    );
    expect(screen.getByTestId("recent-reviews")).toHaveTextContent(
      "RecentReviews for usr_1",
    );
  });

  it("renders unverified warning alert and fallback fields when user lacks phone or verification", async () => {
    const mockUser = {
      id: "usr_2",
      name: "Guest User",
      email: "unverified@example.com",
      emailVerified: false,
      role: null,
      phone: null,
      createdAt: null,
    };

    vi.mocked(requireUserSession).mockResolvedValue({
      user: mockUser as any,
      session: {} as any,
    });

    const page = await AccountOverviewPage();
    render(page);

    expect(
      screen.getByRole("heading", { name: "Welcome back, Guest User!" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Email Not Verified")).toBeInTheDocument();
    expect(screen.getByText("Verify your email")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Verify Now" }),
    ).toHaveAttribute("href", "/auth/verify-email");

    // Fallbacks
    expect(screen.getByText("Customer")).toBeInTheDocument();
    expect(screen.getByText("Not set")).toBeInTheDocument();
    expect(screen.getByText("—")).toBeInTheDocument();
  });
});
