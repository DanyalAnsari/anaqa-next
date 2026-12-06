// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { UpdateStatusForm } from "@/app/admin/orders/_components/update-status-form";
import { updateOrderStatus } from "@/app/admin/orders/_lib/actions";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}));

vi.mock("@/app/admin/orders/_lib/actions", () => ({
  updateOrderStatus: vi.fn().mockResolvedValue({ success: true }),
}));

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe("Issue 7: UpdateStatusForm damaged item checkbox", () => {
  it("submits damaged: true when cancelling a delivered order with damaged box checked", async () => {
    const user = userEvent.setup();

    render(
      <UpdateStatusForm
        orderId="a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11"
        currentStatus="delivered"
        transitions={["cancelled"]}
      />,
    );

    if (!Element.prototype.hasPointerCapture) {
      Element.prototype.hasPointerCapture = () => false;
    }
    if (!Element.prototype.scrollIntoView) {
      Element.prototype.scrollIntoView = () => {};
    }

    await user.click(screen.getByRole("combobox"));
    await user.click(await screen.findByRole("option", { name: /cancelled/i }));

    const damagedCheckbox = screen.getByRole("checkbox", {
      name: /damaged/i,
    });
    await user.click(damagedCheckbox);

    await user.click(screen.getByRole("button", { name: /update order/i }));

    await waitFor(() => {
      expect(updateOrderStatus).toHaveBeenCalledWith(
        expect.objectContaining({
          orderId: "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11",
          status: "cancelled",
          damaged: true,
        }),
      );
    });
  });
});
