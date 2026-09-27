import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AddressForm } from "@/app/account/addresses/_components/address-form";
import {
  createAddress,
  updateAddress,
} from "@/app/account/addresses/_lib/actions";
import { toast } from "sonner";
import type { Address } from "@/database/schemas";

const mockPush = vi.fn();
const mockRefresh = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    refresh: mockRefresh,
  }),
}));

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock("@/app/account/addresses/_lib/actions", () => ({
  createAddress: vi.fn(),
  updateAddress: vi.fn(),
}));

describe("AddressForm Component", () => {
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
    isDefault: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders empty form in create mode with 'Add Address' button", () => {
    render(<AddressForm mode="create" />);

    expect(screen.getByText("New Address Information")).toBeInTheDocument();
    expect(screen.getByLabelText(/full name/i)).toHaveValue("");
    expect(
      screen.getByRole("button", { name: /add address/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /cancel/i })).toHaveAttribute(
      "href",
      "/account/addresses",
    );
  });

  it("renders pre-populated values in edit mode with 'Save Changes' button", () => {
    render(
      <AddressForm
        mode="edit"
        addressId={mockAddress.id}
        initialData={mockAddress}
      />,
    );

    expect(screen.getByText("Address Details")).toBeInTheDocument();
    expect(screen.getByLabelText(/full name/i)).toHaveValue("Jane Doe");
    expect(screen.getByLabelText(/phone number/i)).toHaveValue("+966501234567");
    expect(screen.getByLabelText(/street address/i)).toHaveValue(
      "123 King Fahd Rd",
    );
    expect(screen.getByLabelText(/city/i)).toHaveValue("Riyadh");
    expect(
      screen.getByRole("button", { name: /save changes/i }),
    ).toBeInTheDocument();
  });

  it("creates a new address successfully on submit in create mode", async () => {
    const user = userEvent.setup();
    vi.mocked(createAddress).mockResolvedValue({
      success: true,
      data: { id: "new-addr-id" },
    });

    render(<AddressForm mode="create" />);

    await user.type(screen.getByLabelText(/full name/i), "John Smith");
    await user.type(screen.getByLabelText(/phone number/i), "+966509876543");
    await user.type(
      screen.getByLabelText(/street address/i),
      "456 Olaya Street",
    );
    await user.type(screen.getByLabelText(/city/i), "Riyadh");
    await user.type(screen.getByLabelText(/state \/ province/i), "Riyadh");
    await user.type(screen.getByLabelText(/postal code/i), "54321");

    const submitBtn = screen.getByRole("button", { name: /add address/i });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(createAddress).toHaveBeenCalledWith(
        expect.objectContaining({
          fullName: "John Smith",
          phone: "+966509876543",
          street: "456 Olaya Street",
          city: "Riyadh",
        }),
      );
      expect(toast.success).toHaveBeenCalledWith("Address added", {
        description: "Your new address has been created successfully.",
      });
      expect(mockPush).toHaveBeenCalledWith("/account/addresses");
      expect(mockRefresh).toHaveBeenCalled();
    });
  });

  it("updates an existing address successfully on submit in edit mode", async () => {
    const user = userEvent.setup();
    vi.mocked(updateAddress).mockResolvedValue({ success: true });

    render(
      <AddressForm
        mode="edit"
        addressId={mockAddress.id}
        initialData={mockAddress}
      />,
    );

    const nameInput = screen.getByLabelText(/full name/i);
    await user.clear(nameInput);
    await user.type(nameInput, "Jane Updated");

    const saveBtn = screen.getByRole("button", { name: /save changes/i });
    await user.click(saveBtn);

    await waitFor(() => {
      expect(updateAddress).toHaveBeenCalledWith(
        mockAddress.id,
        expect.objectContaining({
          fullName: "Jane Updated",
        }),
      );
      expect(toast.success).toHaveBeenCalledWith("Address updated", {
        description: "Your address changes have been saved.",
      });
      expect(mockPush).toHaveBeenCalledWith("/account/addresses");
      expect(mockRefresh).toHaveBeenCalled();
    });
  });

  it("shows error toast when address update fails", async () => {
    const user = userEvent.setup();
    vi.mocked(updateAddress).mockResolvedValue({
      success: false,
      error: "Address not found",
    });

    render(
      <AddressForm
        mode="edit"
        addressId={mockAddress.id}
        initialData={mockAddress}
      />,
    );

    const nameInput = screen.getByLabelText(/full name/i);
    await user.clear(nameInput);
    await user.type(nameInput, "Jane Error Test");

    const saveBtn = screen.getByRole("button", { name: /save changes/i });
    await user.click(saveBtn);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith("Address not found");
    });
  });

  it("shows error toast when address creation fails", async () => {
    const user = userEvent.setup();
    vi.mocked(createAddress).mockResolvedValue({
      success: false,
      error: "Failed to connect to database",
    });

    render(<AddressForm mode="create" />);

    await user.type(screen.getByLabelText(/full name/i), "John Smith");
    await user.type(screen.getByLabelText(/phone number/i), "+966509876543");
    await user.type(screen.getByLabelText(/street address/i), "456 Olaya St");
    await user.type(screen.getByLabelText(/city/i), "Riyadh");
    await user.type(screen.getByLabelText(/state \/ province/i), "Riyadh");
    await user.type(screen.getByLabelText(/postal code/i), "54321");

    const submitBtn = screen.getByRole("button", { name: /add address/i });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith("Failed to connect to database");
    });
  });
});
