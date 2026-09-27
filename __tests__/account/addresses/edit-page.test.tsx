import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import EditAddressPage from "@/app/account/addresses/[id]/page";
import { requireUserSession } from "@/lib/auth/server";
import { getAddressById } from "@/app/account/addresses/_lib/queries";

vi.mock("@/lib/auth/server", () => ({
  requireUserSession: vi.fn(),
}));

vi.mock("@/app/account/addresses/_lib/queries", () => ({
  getAddressById: vi.fn(),
}));

vi.mock("@/app/account/addresses/_components/address-form", () => ({
  AddressForm: ({
    mode,
    addressId,
  }: {
    mode: string;
    addressId?: string;
  }) => (
    <div data-testid="address-form">
      AddressForm mode={mode} id={addressId}
    </div>
  ),
}));

describe("EditAddressPage Server Component", () => {
  const mockAddress = {
    id: "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
    userId: "user-123",
    label: "home",
    fullName: "Jane Doe",
  };

  it("renders Edit Address page with pre-fetched address data", async () => {
    vi.mocked(requireUserSession).mockResolvedValue({
      user: { id: "user-123" } as any,
      session: {} as any,
    });
    vi.mocked(getAddressById).mockResolvedValue(mockAddress as any);

    const page = await EditAddressPage({
      params: Promise.resolve({ id: mockAddress.id }),
    });
    render(page);

    expect(
      screen.getByRole("heading", { name: "Edit Address" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Back to Addresses")).toBeInTheDocument();
    expect(screen.getByTestId("address-form")).toHaveTextContent(
      `mode=edit id=${mockAddress.id}`,
    );
  });
});
