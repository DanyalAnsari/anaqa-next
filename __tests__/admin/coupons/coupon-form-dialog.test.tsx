import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const { mockUpdateCoupon, mockCreateCoupon } = vi.hoisted(() => ({
  mockUpdateCoupon: vi.fn(),
  mockCreateCoupon: vi.fn(),
}));

vi.mock("@/app/admin/coupons/_lib/actions", () => ({
  updateCoupon: mockUpdateCoupon,
  createCoupon: mockCreateCoupon,
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    refresh: vi.fn(),
  }),
}));

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

import { CouponFormDialog } from "@/app/admin/coupons/_components/coupon-form-dialog";
import type { CouponItemDTO } from "@/app/admin/coupons/_lib/dto";

function expectedLocalInput(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

describe("Issue 29: CouponFormDialog preserves local/UTC instant on edit", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUpdateCoupon.mockResolvedValue({ success: true });
  });

  it("displays local time in datetime-local inputs and submits exact ISO instants unchanged", async () => {
    const user = userEvent.setup();
    const validFrom = new Date("2026-12-01T10:15:00.000Z");
    const validUntil = new Date("2026-12-31T22:45:00.000Z");

    const coupon: CouponItemDTO = {
      id: "11111111-1111-4111-8111-111111111111",
      code: "WINTER20",
      description: "Winter sale",
      discountType: "percentage",
      discountValue: 20,
      minimumPurchase: 100,
      maximumDiscount: 50,
      usageLimit: 100,
      usedCount: 5,
      perUserLimit: 1,
      validFrom,
      validUntil,
      isActive: true,
      createdAt: new Date("2026-11-01T00:00:00.000Z"),
    };

    render(
      <CouponFormDialog
        open={true}
        onOpenChange={vi.fn()}
        coupon={coupon}
      />,
    );

    const dateInputs = document.querySelectorAll('input[type="datetime-local"]');
    expect(dateInputs).toHaveLength(2);
    expect((dateInputs[0] as HTMLInputElement).value).toBe(
      expectedLocalInput(validFrom),
    );
    expect((dateInputs[1] as HTMLInputElement).value).toBe(
      expectedLocalInput(validUntil),
    );

    await user.click(screen.getByRole("button", { name: /^update$/i }));

    await waitFor(() => {
      expect(mockUpdateCoupon).toHaveBeenCalledWith(
        coupon.id,
        expect.objectContaining({
          validFrom: validFrom.toISOString(),
          validUntil: validUntil.toISOString(),
        }),
      );
    });
  });
});
