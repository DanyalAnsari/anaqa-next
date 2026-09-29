import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import ReviewsPage from "@/app/account/reviews/page";
import { requireUserSession } from "@/lib/auth/server";
import { getUserReviews } from "@/app/account/reviews/_lib/queries";

vi.mock("@/lib/auth/server", () => ({
  requireUserSession: vi.fn(),
}));

vi.mock("@/app/account/reviews/_lib/queries", () => ({
  getUserReviews: vi.fn(),
}));

vi.mock("@/app/account/reviews/_components/client-review", () => ({
  ReviewsClient: ({ reviews }: { reviews: any[] }) => (
    <div data-testid="reviews-client">Reviews Count: {reviews.length}</div>
  ),
}));

describe("ReviewsPage Server Component", () => {
  it("renders server-side empty state when user has no reviews", async () => {
    vi.mocked(requireUserSession).mockResolvedValue({
      user: { id: "user-123" } as any,
      session: {} as any,
    });
    vi.mocked(getUserReviews).mockResolvedValue([]);

    const page = await ReviewsPage();
    render(page);

    expect(
      screen.getByRole("heading", { name: "My Reviews" }),
    ).toBeInTheDocument();
    expect(screen.getByText("No Reviews Yet")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /start shopping/i }),
    ).toHaveAttribute("href", "/shop");
    expect(screen.queryByTestId("reviews-client")).not.toBeInTheDocument();
  });

  it("renders heading and passes fetched reviews to client component", async () => {
    vi.mocked(requireUserSession).mockResolvedValue({
      user: { id: "user-123" } as any,
      session: {} as any,
    });
    vi.mocked(getUserReviews).mockResolvedValue([
      {
        id: "a1b2c3d4-e5f6-4a8b-8c0d-1e2f3a4b5c6d",
        userId: "user-123",
        productId: "c1b2c3d4-e5f6-4a8b-8c0d-1e2f3a4b5c6d",
        orderId: null,
        rating: 5,
        title: "Magnificent Abaya",
        comment: "Exceeded my expectations entirely!",
        isVerifiedPurchase: true,
        isApproved: true,
        createdAt: new Date("2026-01-01T00:00:00Z"),
        updatedAt: new Date("2026-01-01T00:00:00Z"),
        productName: "Silk Crepe Abaya",
        productSlug: "silk-crepe-abaya",
        productPrice: 220,
        productIsActive: true,
        imageUrl: null,
        imageAlt: "Silk Crepe Abaya",
      },
    ]);

    const page = await ReviewsPage();
    render(page);

    expect(
      screen.getByRole("heading", { name: "My Reviews" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("View and manage your product reviews and ratings."),
    ).toBeInTheDocument();
    expect(screen.getByTestId("reviews-client")).toHaveTextContent(
      "Reviews Count: 1",
    );
  });
});

