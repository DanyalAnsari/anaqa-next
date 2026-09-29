import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ReviewStats } from "@/app/account/reviews/_components/review-stats";
import type { UserReviewDTO } from "@/app/account/reviews/_lib/dto";

describe("ReviewStats Server Component", () => {
  const mockReviews: UserReviewDTO[] = [
    {
      id: "r-1",
      userId: "u-1",
      productId: "p-1",
      orderId: null,
      rating: 5,
      title: "Excellent",
      comment: "Super quality",
      isVerifiedPurchase: true,
      isApproved: true,
      createdAt: new Date("2026-01-01"),
      updatedAt: new Date("2026-01-01"),
      productName: "Silk Abaya",
      productSlug: "silk-abaya",
      productPrice: 200,
      productIsActive: true,
      imageUrl: null,
      imageAlt: "Silk Abaya",
    },
    {
      id: "r-2",
      userId: "u-1",
      productId: "p-2",
      orderId: null,
      rating: 3,
      title: "Average",
      comment: "Okayish",
      isVerifiedPurchase: false,
      isApproved: true,
      createdAt: new Date("2026-01-02"),
      updatedAt: new Date("2026-01-02"),
      productName: "Linen Abaya",
      productSlug: "linen-abaya",
      productPrice: 120,
      productIsActive: true,
      imageUrl: null,
      imageAlt: "Linen Abaya",
    },
  ];

  it("calculates and displays the average rating and review counts accurately", () => {
    render(<ReviewStats reviews={mockReviews} />);
    expect(screen.getByText("4.0")).toBeInTheDocument();
    expect(screen.getByText("2 reviews")).toBeInTheDocument();
  });

  it("handles empty review list gracefully", () => {
    render(<ReviewStats reviews={[]} />);
    expect(screen.getByText("0.0")).toBeInTheDocument();
    expect(screen.getByText("0 reviews")).toBeInTheDocument();
  });
});
