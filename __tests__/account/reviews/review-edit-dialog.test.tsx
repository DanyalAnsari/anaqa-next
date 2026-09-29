import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { ReviewEditDialog } from "@/app/account/reviews/_components/review-edit-dialog";
import { updateReview } from "@/app/account/reviews/_lib/actions";
import { toast } from "sonner";

vi.mock("@/app/account/reviews/_lib/actions", () => ({
  updateReview: vi.fn(),
}));

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe("ReviewEditDialog Component", () => {
  const sampleReview = {
    id: "r-123",
    rating: 4,
    title: "Very Nice",
    comment: "Comfortable and pleasant everyday wear.",
    productName: "Linen Abaya",
  };

  it("renders with pre-populated review values", () => {
    render(
      <ReviewEditDialog
        open={true}
        onOpenChange={vi.fn()}
        review={sampleReview}
      />,
    );

    expect(screen.getByText(/Edit Review/i)).toBeInTheDocument();
    expect(screen.getByDisplayValue("Very Nice")).toBeInTheDocument();
    expect(
      screen.getByDisplayValue("Comfortable and pleasant everyday wear."),
    ).toBeInTheDocument();
  });

  it("submits updated review values successfully", async () => {
    vi.mocked(updateReview).mockResolvedValue({ success: true });
    const onOpenChange = vi.fn();

    render(
      <ReviewEditDialog
        open={true}
        onOpenChange={onOpenChange}
        review={sampleReview}
      />,
    );

    const titleInput = screen.getByDisplayValue("Very Nice");
    fireEvent.change(titleInput, { target: { value: "Exceptionally Nice" } });

    const submitBtn = screen.getByRole("button", { name: /save changes/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(updateReview).toHaveBeenCalledWith("r-123", {
        rating: 4,
        title: "Exceptionally Nice",
        comment: "Comfortable and pleasant everyday wear.",
      });
      expect(toast.success).toHaveBeenCalledWith("Review updated", expect.any(Object));
      expect(onOpenChange).toHaveBeenCalledWith(false);
    });
  });
});
