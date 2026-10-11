import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { WaitlistItemCard } from "@/app/account/waitlist/_components/waitlist-item-card";
import { WaitlistRemoveButton } from "@/app/account/waitlist/_components/waitlist-remove-button";
import { removeFromWaitlist } from "@/app/account/waitlist/_lib/actions";
import { toast } from "sonner";

vi.mock("@/app/account/waitlist/_lib/actions", () => ({
  removeFromWaitlist: vi.fn(),
}));

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe("Waitlist Components", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("WaitlistItemCard", () => {
    const mockItem = {
      id: "w-1",
      email: "user@example.com",
      productId: "p-1",
      variantSize: "L" as const,
      notified: false,
      notifiedAt: null,
      createdAt: new Date("2026-01-01"),
      productName: "Linen Dress",
      productSlug: "linen-dress",
      productPrice: 120,
      productIsActive: true,
      imageUrl: "/images/linen.jpg",
      imageAlt: "Linen Dress",
      currentStock: 0,
      isBackInStock: false,
    };

    it("renders item details, size, and waiting status", () => {
      render(<WaitlistItemCard item={mockItem} />);

      expect(screen.getByText("Linen Dress")).toBeInTheDocument();
      expect(screen.getByText("Size: L")).toBeInTheDocument();
      expect(screen.getByText("Waiting")).toBeInTheDocument();
      expect(screen.queryByRole("link", { name: /shop now/i })).not.toBeInTheDocument();
    });

    it("renders back-in-stock badge and shop now button when stock is available", () => {
      render(
        <WaitlistItemCard
          item={{
            ...mockItem,
            currentStock: 3,
            isBackInStock: true,
          }}
        />,
      );

      expect(screen.getByText("Back in Stock")).toBeInTheDocument();
      expect(screen.getByRole("link", { name: /shop now/i })).toBeInTheDocument();
    });
  });

  describe("WaitlistRemoveButton", () => {
    it("calls removeFromWaitlist and shows toast on click", async () => {
      vi.mocked(removeFromWaitlist).mockResolvedValue({ success: true });

      render(<WaitlistRemoveButton waitlistId="w-1" />);

      const button = screen.getByRole("button", {
        name: /remove from waitlist/i,
      });
      fireEvent.click(button);

      await waitFor(() => {
        expect(removeFromWaitlist).toHaveBeenCalledWith("w-1");
        expect(toast.success).toHaveBeenCalledWith("Removed from waitlist");
      });
    });

    it("shows error toast when remove action fails", async () => {
      vi.mocked(removeFromWaitlist).mockResolvedValue({
        success: false,
        error: "Failed to remove",
      });

      render(<WaitlistRemoveButton waitlistId="w-1" />);

      const button = screen.getByRole("button", {
        name: /remove from waitlist/i,
      });
      fireEvent.click(button);

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith("Failed to remove");
      });
    });
  });
});
