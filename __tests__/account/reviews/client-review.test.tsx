import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { ReviewsClient } from "@/app/account/reviews/_components/client-review";

vi.mock("@/app/account/reviews/_lib/actions", () => ({
  deleteReview: vi.fn(),
  updateReview: vi.fn(),
}));

describe("ReviewsClient Component", () => {
  const mockReviews = [
    {
      id: "a1b2c3d4-e5f6-4a8b-8c0d-1e2f3a4b5c6d",
      userId: "b1b2c3d4-e5f6-4a8b-8c0d-1e2f3a4b5c6d",
      productId: "c1b2c3d4-e5f6-4a8b-8c0d-1e2f3a4b5c6d",
      orderId: null,
      rating: 5,
      title: "Superb Silk",
      comment: "Super smooth fabric and top stitching.",
      isVerifiedPurchase: true,
      isApproved: true,
      createdAt: new Date("2026-01-01T00:00:00Z"),
      updatedAt: new Date("2026-01-01T00:00:00Z"),
      productName: "Premium Black Abaya",
      productSlug: "premium-black-abaya",
      productPrice: 280,
      productIsActive: true,
      imageUrl: null,
      imageAlt: "Premium Black Abaya",
    },
    {
      id: "a2b2c3d4-e5f6-4a8b-8c0d-1e2f3a4b5c6d",
      userId: "b1b2c3d4-e5f6-4a8b-8c0d-1e2f3a4b5c6d",
      productId: "c2b2c3d4-e5f6-4a8b-8c0d-1e2f3a4b5c6d",
      orderId: null,
      rating: 3,
      title: "Average Linen",
      comment: "Decent but expected better fit.",
      isVerifiedPurchase: false,
      isApproved: false,
      createdAt: new Date("2026-01-02T00:00:00Z"),
      updatedAt: new Date("2026-01-02T00:00:00Z"),
      productName: "Linen Daily Abaya",
      productSlug: "linen-daily-abaya",
      productPrice: 150,
      productIsActive: true,
      imageUrl: null,
      imageAlt: "Linen Daily Abaya",
    },
  ];

  it("renders reviews list and review cards", () => {
    render(<ReviewsClient reviews={mockReviews} />);
    expect(screen.getByText("Superb Silk")).toBeInTheDocument();
    expect(screen.getByText("Average Linen")).toBeInTheDocument();
  });

  it("renders filter controls for rating and status", () => {
    render(<ReviewsClient reviews={mockReviews} />);
    expect(screen.getByText("All Ratings")).toBeInTheDocument();
    expect(screen.getByText("All Status")).toBeInTheDocument();
  });

});
