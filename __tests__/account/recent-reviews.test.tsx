import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { RecentReviews } from "@/app/account/_components/recent-reviews";
import { getRecentReviews } from "@/app/account/reviews/_lib/queries";

vi.mock("@/app/account/reviews/_lib/queries", () => ({
  getRecentReviews: vi.fn(),
}));

describe("RecentReviews Component", () => {
  const userId = "usr_123";

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders empty state when user has no recent reviews", async () => {
    vi.mocked(getRecentReviews).mockResolvedValue([]);

    const component = await RecentReviews({ userId });
    render(component);

    expect(getRecentReviews).toHaveBeenCalledWith(userId, 3);
    expect(screen.getByText("No Reviews Yet")).toBeInTheDocument();
    expect(
      screen.getByText("Share your experience after receiving your orders."),
    ).toBeInTheDocument();
  });

  it("renders recent reviews with product links, approval statuses, and ratings", async () => {
    const mockReviews = [
      {
        id: "rev_1",
        rating: 5,
        title: "Exceptional Fabric",
        comment: "The silk quality exceeded my expectations.",
        isApproved: true,
        isVerifiedPurchase: true,
        createdAt: new Date("2026-03-01T10:00:00Z"),
        productName: "Emerald Silk Abaya",
        productSlug: "emerald-silk-abaya",
      },
      {
        id: "rev_2",
        rating: 3,
        title: "Decent Fit",
        comment: "Slightly longer than expected.",
        isApproved: false,
        isVerifiedPurchase: false,
        createdAt: new Date("2026-03-04T15:30:00Z"),
        productName: "Linen Open Abaya",
        productSlug: "linen-open-abaya",
      },
    ];

    vi.mocked(getRecentReviews).mockResolvedValue(mockReviews);

    const component = await RecentReviews({ userId });
    render(component);

    expect(screen.getByText("Emerald Silk Abaya")).toBeInTheDocument();
    expect(screen.getByText("Linen Open Abaya")).toBeInTheDocument();

    const link1 = screen.getByRole("link", { name: /Emerald Silk Abaya/i });
    expect(link1).toHaveAttribute("href", "/products/emerald-silk-abaya");

    expect(screen.getByText("Published")).toBeInTheDocument();
    expect(screen.getByText("Pending")).toBeInTheDocument();

    expect(screen.getByText("Exceptional Fabric")).toBeInTheDocument();
    expect(screen.getByText(/The silk quality exceeded my expectations\./)).toBeInTheDocument();
  });
});
