import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { AccountBreadcrumb } from "@/app/account/_components/account-breadcrumb";
import { usePathname } from "next/navigation";

vi.mock("next/navigation", () => ({
  usePathname: vi.fn(),
}));

describe("AccountBreadcrumb Component", () => {
  it("renders basic breadcrumbs when at /account", () => {
    vi.mocked(usePathname).mockReturnValue("/account");
    render(<AccountBreadcrumb />);

    expect(screen.getByText("Home")).toBeInTheDocument();
    expect(screen.getByText("Account")).toBeInTheDocument();
    expect(screen.queryByText("Orders")).not.toBeInTheDocument();
  });

  it("renders 2-level section breadcrumbs for /account/orders", () => {
    vi.mocked(usePathname).mockReturnValue("/account/orders");
    render(<AccountBreadcrumb />);

    expect(screen.getByText("Home")).toBeInTheDocument();
    expect(screen.getByText("Account")).toBeInTheDocument();
    expect(screen.getByText("Orders")).toBeInTheDocument();
  });

  it("renders 2-level section breadcrumbs for /account/addresses", () => {
    vi.mocked(usePathname).mockReturnValue("/account/addresses");
    render(<AccountBreadcrumb />);

    expect(screen.getByText("Addresses")).toBeInTheDocument();
  });

  it("renders 3-level deep breadcrumbs for /account/addresses/new with capitalized 'New'", () => {
    vi.mocked(usePathname).mockReturnValue("/account/addresses/new");
    render(<AccountBreadcrumb />);

    expect(screen.getByText("Addresses")).toBeInTheDocument();
    expect(screen.getByText("New")).toBeInTheDocument();
  });

  it("renders 3-level deep breadcrumbs for order detail /account/orders/ord-12345", () => {
    vi.mocked(usePathname).mockReturnValue("/account/orders/ord-12345");
    render(<AccountBreadcrumb />);

    expect(screen.getByText("Orders")).toBeInTheDocument();
    expect(screen.getByText("ord-12345")).toBeInTheDocument();
  });
});
