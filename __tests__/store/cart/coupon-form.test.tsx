import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CouponForm } from "@/app/(store)/cart/_components/coupon-form";
import { CartStoreProvider } from "@/components/providers/cart-store-provider";
import { createCartStore } from "@/stores/cartStore";
import { toast } from "sonner";

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock("@/app/(store)/cart/actions", () => ({
  applyCoupon: vi.fn(),
  removeCoupon: vi.fn(),
  addToCart: vi.fn(),
  removeCartItem: vi.fn(),
  updateCartItemQuantity: vi.fn(),
  clearCart: vi.fn(),
  syncLocalCartToDb: vi.fn(),
}));

import { applyCoupon, removeCoupon } from "@/app/(store)/cart/actions";

describe("CouponForm Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it("renders input field and apply button when no coupon is applied", () => {
    const store = createCartStore({
      items: [],
      isDrawerOpen: false,
      couponCode: null,
      status: "idle",
      error: null,
    });

    render(
      <CartStoreProvider>
        <CouponForm />
      </CartStoreProvider>,
    );

    expect(screen.getByPlaceholderText(/promo code/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /apply/i })).toBeInTheDocument();
  });

  it("displays applied coupon badge and remove button when coupon is active", () => {
    const initialState = {
      items: [],
      isDrawerOpen: false,
      couponCode: "EID2026",
      status: "idle" as const,
      error: null,
    };

    render(
      <CartStoreProvider initialState={initialState}>
        <CouponForm />
      </CartStoreProvider>,
    );

    expect(screen.getByText("EID2026")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /remove/i })).toBeInTheDocument();
  });

  it("applies coupon successfully and triggers toast", async () => {
    const user = userEvent.setup();
    vi.mocked(applyCoupon).mockResolvedValueOnce({ success: true });

    render(
      <CartStoreProvider>
        <CouponForm />
      </CartStoreProvider>,
    );

    const input = screen.getByPlaceholderText(/promo code/i);
    await user.type(input, "eid2026");

    const applyBtn = screen.getByRole("button", { name: /apply/i });
    await user.click(applyBtn);

    await waitFor(() => {
      expect(applyCoupon).toHaveBeenCalledWith("EID2026");
      expect(toast.success).toHaveBeenCalledWith('Coupon "EID2026" applied!');
    });
  });

  it("shows error toast when server rejects coupon", async () => {
    const user = userEvent.setup();
    vi.mocked(applyCoupon).mockResolvedValueOnce({
      success: false,
      error: "Invalid or expired coupon code",
    });

    render(
      <CartStoreProvider>
        <CouponForm />
      </CartStoreProvider>,
    );

    const input = screen.getByPlaceholderText(/promo code/i);
    await user.type(input, "INVALID");

    const applyBtn = screen.getByRole("button", { name: /apply/i });
    await user.click(applyBtn);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith("Invalid or expired coupon code");
    });
  });

  it("removes active coupon when clicking remove button", async () => {
    const user = userEvent.setup();
    vi.mocked(removeCoupon).mockResolvedValueOnce({ success: true });

    const initialState = {
      items: [],
      isDrawerOpen: false,
      couponCode: "WELCOME10",
      status: "idle" as const,
      error: null,
    };

    render(
      <CartStoreProvider initialState={initialState}>
        <CouponForm />
      </CartStoreProvider>,
    );

    const removeBtn = screen.getByRole("button", { name: /remove/i });
    await user.click(removeBtn);

    await waitFor(() => {
      expect(removeCoupon).toHaveBeenCalled();
      expect(toast.success).toHaveBeenCalledWith("Coupon removed");
    });
  });
});
