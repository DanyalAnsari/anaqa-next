import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import AccountLayout from "@/app/account/layout";
import { requireUserSession } from "@/lib/auth/server";

vi.mock("@/lib/auth/server", () => ({
  requireUserSession: vi.fn(),
}));

vi.mock("@/components/layout/store-header", () => ({
  StoreHeader: () => <header data-testid="store-header">Store Header</header>,
}));

vi.mock("@/components/layout/store-footer", () => ({
  StoreFooter: () => <footer data-testid="store-footer">Store Footer</footer>,
}));

vi.mock("@/components/shared/cart-drawer", () => ({
  CartDrawer: ({ isAuthenticated }: { isAuthenticated: boolean }) => (
    <div data-testid="cart-drawer">CartDrawer (Auth: {String(isAuthenticated)})</div>
  ),
}));

vi.mock("@/app/account/_components/account-breadcrumb", () => ({
  AccountBreadcrumb: () => (
    <div data-testid="account-breadcrumb">Account Breadcrumb</div>
  ),
}));

vi.mock("@/app/account/_components/account-sidebar", () => ({
  AccountSidebar: () => <aside data-testid="account-sidebar">Account Sidebar</aside>,
}));

describe("AccountLayout Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("authenticates and renders standard layout structure with sidebar, breadcrumbs, and children", async () => {
    vi.mocked(requireUserSession).mockResolvedValue({
      user: { id: "user_123" } as any,
      session: {} as any,
    });

    const layout = await AccountLayout({
      children: <div data-testid="child-content">Profile Content</div>,
    });
    render(layout);

    expect(requireUserSession).toHaveBeenCalledWith("/auth/sign-in");
    expect(screen.getByTestId("store-header")).toBeInTheDocument();
    expect(screen.getByTestId("store-footer")).toBeInTheDocument();
    expect(screen.getByTestId("cart-drawer")).toHaveTextContent("CartDrawer (Auth: true)");
    expect(screen.getByTestId("account-breadcrumb")).toBeInTheDocument();
    expect(screen.getByTestId("account-sidebar")).toBeInTheDocument();
    expect(screen.getByTestId("child-content")).toBeInTheDocument();
  });
});
