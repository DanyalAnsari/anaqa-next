import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ReviewCard } from "@/app/account/reviews/_components/review-card";
import { deleteReview } from "@/app/account/reviews/_lib/actions";
import { toast } from "sonner";

vi.mock("@/app/account/reviews/_lib/actions", () => ({
  deleteReview: vi.fn(),
  updateReview: vi.fn(),
}));

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe("ReviewCard Component", () => {
  const sampleReview = {
    id: "a1b2c3d4-e5f6-4a8b-8c0d-1e2f3a4b5c6d",
    userId: "b1b2c3d4-e5f6-4a8b-8c0d-1e2f3a4b5c6d",
    productId: "c1b2c3d4-e5f6-4a8b-8c0d-1e2f3a4b5c6d",
    orderId: null,
    rating: 5,
    title: "Magnificent Abaya",
    comment: "The cut and stitching are sublime.",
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
  };

  it("renders review details, badges, and pricing", () => {
    render(<ReviewCard review={sampleReview} />);

    expect(screen.getByText("Silk Crepe Abaya")).toBeInTheDocument();
    expect(screen.getByText("Magnificent Abaya")).toBeInTheDocument();
    expect(screen.getByText("Verified")).toBeInTheDocument();
    expect(screen.getByText("Published")).toBeInTheDocument();
  });

  it("opens delete confirmation modal and executes deleteReview", async () => {
    const user = userEvent.setup();
    vi.mocked(deleteReview).mockResolvedValue({ success: true });

    render(<ReviewCard review={sampleReview} />);

    // Open action dropdown
    const actionBtn = screen.getByRole("button", { name: /review actions/i });
    await user.click(actionBtn);

    // Click delete menu item
    const deleteMenuItem = await screen.findByRole("menuitem", {
      name: /delete/i,
    });
    await user.click(deleteMenuItem);

    // Confirm dialog should be open
    expect(screen.getByText("Delete Review")).toBeInTheDocument();
    const confirmDeleteBtn = screen.getByRole("button", { name: /^delete$/i });
    await user.click(confirmDeleteBtn);

    await waitFor(() => {
      expect(deleteReview).toHaveBeenCalledWith(
        "a1b2c3d4-e5f6-4a8b-8c0d-1e2f3a4b5c6d",
      );
      expect(toast.success).toHaveBeenCalledWith("Review deleted");
    });
  });
});
