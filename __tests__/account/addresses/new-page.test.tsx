import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import NewAddressPage from "@/app/account/addresses/new/page";
import { requireUserSession } from "@/lib/auth/server";

vi.mock("@/lib/auth/server", () => ({
  requireUserSession: vi.fn(),
}));

vi.mock("@/app/account/addresses/_components/address-form", () => ({
  AddressForm: ({ mode }: { mode: string }) => (
    <div data-testid="address-form">AddressForm mode={mode}</div>
  ),
}));

describe("NewAddressPage Server Component", () => {
  it("renders Add New Address header and AddressForm in create mode", async () => {
    vi.mocked(requireUserSession).mockResolvedValue({
      user: { id: "u-1" } as any,
      session: {} as any,
    });

    const page = await NewAddressPage();
    render(page);

    expect(
      screen.getByRole("heading", { name: "Add New Address" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Back to Addresses")).toBeInTheDocument();
    expect(screen.getByTestId("address-form")).toHaveTextContent("mode=create");
  });
});
