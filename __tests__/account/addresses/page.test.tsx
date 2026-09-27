import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import AddressesPage from "@/app/account/addresses/page";
import { requireUserSession } from "@/lib/auth/server";
import { getUserAddresses } from "@/app/account/addresses/_lib/queries";

vi.mock("@/lib/auth/server", () => ({
  requireUserSession: vi.fn(),
}));

vi.mock("@/app/account/addresses/_lib/queries", () => ({
  getUserAddresses: vi.fn(),
}));

vi.mock("@/app/account/addresses/_components/address-card", () => ({
  AddressCard: ({ address }: { address: any }) => (
    <div data-testid="address-card">
      {address.fullName} - {address.street}
    </div>
  ),
}));

describe("AddressesPage Server Component", () => {
  const mockAddress = {
    id: "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
    userId: "user-123",
    label: "home",
    fullName: "Jane Doe",
    street: "123 King Fahd Rd",
    isDefault: true,
    createdAt: new Date(),
  };

  it("renders empty state when user has no addresses", async () => {
    vi.mocked(requireUserSession).mockResolvedValue({
      user: { id: "user-123" } as any,
      session: {} as any,
    });
    vi.mocked(getUserAddresses).mockResolvedValue([]);

    const page = await AddressesPage();
    render(page);

    expect(
      screen.getByRole("heading", { name: "My Addresses" }),
    ).toBeInTheDocument();
    expect(screen.getByText("No Addresses Yet")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /add your first address/i }),
    ).toHaveAttribute("href", "/account/addresses/new");
  });

  it("renders address cards when user has addresses", async () => {
    vi.mocked(requireUserSession).mockResolvedValue({
      user: { id: "user-123" } as any,
      session: {} as any,
    });
    vi.mocked(getUserAddresses).mockResolvedValue([mockAddress as any]);

    const page = await AddressesPage();
    render(page);

    expect(
      screen.getByRole("heading", { name: "My Addresses" }),
    ).toBeInTheDocument();
    expect(screen.getByTestId("address-card")).toHaveTextContent(
      "Jane Doe - 123 King Fahd Rd",
    );
  });
});
