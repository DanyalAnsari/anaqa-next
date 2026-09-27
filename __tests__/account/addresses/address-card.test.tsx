import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AddressCard } from "@/app/account/addresses/_components/address-card";
import {
  deleteAddress,
  setDefaultAddress,
} from "@/app/account/addresses/_lib/actions";
import { toast } from "sonner";
import type { Address } from "@/database/schemas";

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock("@/app/account/addresses/_lib/actions", () => ({
  deleteAddress: vi.fn(),
  setDefaultAddress: vi.fn(),
}));

function renderWithTooltip(ui: React.ReactElement) {
  return render(<TooltipProvider>{ui}</TooltipProvider>);
}

describe("AddressCard Component", () => {
  const mockAddress: Address = {
    id: "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
    userId: "user-123",
    label: "home",
    fullName: "Jane Doe",
    phone: "+966501234567",
    street: "123 King Fahd Rd",
    city: "Riyadh",
    state: "Riyadh Province",
    postalCode: "12345",
    country: "SA",
    isDefault: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders address information properly", () => {
    renderWithTooltip(<AddressCard address={mockAddress} />);

    expect(screen.getByText("home")).toBeInTheDocument();
    expect(screen.getByText("Jane Doe")).toBeInTheDocument();
    expect(screen.getByText("123 King Fahd Rd")).toBeInTheDocument();
    expect(screen.getByText("+966501234567")).toBeInTheDocument();
    expect(screen.queryByText("Default")).not.toBeInTheDocument();
  });

  it("renders Default badge when address isDefault is true and does not render set-default button", () => {
    renderWithTooltip(
      <AddressCard address={{ ...mockAddress, isDefault: true }} />,
    );
    expect(screen.getByText("Default")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /set as default address/i }),
    ).not.toBeInTheDocument();
  });

  it("renders office and other label types cleanly", () => {
    renderWithTooltip(
      <AddressCard address={{ ...mockAddress, label: "office" }} />,
    );
    expect(screen.getByText("office")).toBeInTheDocument();
  });

  it("contains an Edit icon button linking to the dedicated edit page", () => {
    renderWithTooltip(<AddressCard address={mockAddress} />);

    const editBtn = screen.getByRole("link", { name: /edit address/i });
    expect(editBtn).toBeInTheDocument();
    expect(editBtn).toHaveAttribute(
      "href",
      `/account/addresses/${mockAddress.id}`,
    );
  });

  it("executes setDefaultAddress when Set as Default button is clicked on a non-default address", async () => {
    const user = userEvent.setup();
    vi.mocked(setDefaultAddress).mockResolvedValue({ success: true });

    renderWithTooltip(<AddressCard address={mockAddress} />);

    const setDefaultBtn = screen.getByRole("button", {
      name: /set as default address/i,
    });
    expect(setDefaultBtn).toBeInTheDocument();

    await user.click(setDefaultBtn);

    await waitFor(() => {
      expect(setDefaultAddress).toHaveBeenCalledWith(mockAddress.id);
      expect(toast.success).toHaveBeenCalledWith("Default address updated");
    });
  });

  it("shows error toast when setDefaultAddress fails", async () => {
    const user = userEvent.setup();
    vi.mocked(setDefaultAddress).mockResolvedValue({
      success: false,
      error: "Failed to update default address",
    });

    renderWithTooltip(<AddressCard address={mockAddress} />);

    const setDefaultBtn = screen.getByRole("button", {
      name: /set as default address/i,
    });
    await user.click(setDefaultBtn);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        "Failed to update default address",
      );
    });
  });

  it("opens delete confirmation dialog and allows canceling without deleting", async () => {
    const user = userEvent.setup();
    renderWithTooltip(<AddressCard address={mockAddress} />);

    const deleteBtn = screen.getByRole("button", { name: /delete address/i });
    await user.click(deleteBtn);

    expect(
      screen.getByRole("heading", { name: /delete address/i }),
    ).toBeInTheDocument();

    const cancelBtn = screen.getByRole("button", { name: /cancel/i });
    await user.click(cancelBtn);

    expect(deleteAddress).not.toHaveBeenCalled();
  });

  it("opens delete confirmation dialog and executes deleteAddress when Delete button is clicked", async () => {
    const user = userEvent.setup();
    vi.mocked(deleteAddress).mockResolvedValue({ success: true });

    renderWithTooltip(<AddressCard address={mockAddress} />);

    const deleteBtn = screen.getByRole("button", { name: /delete address/i });
    await user.click(deleteBtn);

    expect(
      screen.getByRole("heading", { name: /delete address/i }),
    ).toBeInTheDocument();

    const deleteConfirmBtn = screen.getByRole("button", { name: /^delete$/i });
    await user.click(deleteConfirmBtn);

    await waitFor(() => {
      expect(deleteAddress).toHaveBeenCalledWith(mockAddress.id);
      expect(toast.success).toHaveBeenCalledWith("Address deleted");
    });
  });

  it("displays error toast if deleteAddress returns an error", async () => {
    const user = userEvent.setup();
    vi.mocked(deleteAddress).mockResolvedValue({
      success: false,
      error: "Unable to delete address",
    });

    renderWithTooltip(<AddressCard address={mockAddress} />);

    const deleteBtn = screen.getByRole("button", { name: /delete address/i });
    await user.click(deleteBtn);

    const deleteConfirmBtn = screen.getByRole("button", { name: /^delete$/i });
    await user.click(deleteConfirmBtn);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith("Unable to delete address");
    });
  });
});
