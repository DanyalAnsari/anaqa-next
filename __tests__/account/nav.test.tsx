import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { AccountNav, accountNavigation } from "@/app/account/_components/account-nav";
import { usePathname } from "next/navigation";
import { useFloatingSidebar } from "@/components/ui/floating-sidebar";

vi.mock("next/navigation", () => ({
  usePathname: vi.fn(),
}));

vi.mock("@/components/ui/floating-sidebar", () => ({
  useFloatingSidebar: vi.fn(),
}));

describe("AccountNav Component", () => {
  const mockSetIsOpen = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useFloatingSidebar).mockReturnValue({
      isOpen: true,
      setIsOpen: mockSetIsOpen,
    });
  });

  it("renders all navigation items from accountNavigation configuration", () => {
    vi.mocked(usePathname).mockReturnValue("/account");
    render(<AccountNav />);

    expect(screen.getByRole("navigation", { name: "Account navigation" })).toBeInTheDocument();

    for (const item of accountNavigation) {
      expect(screen.getByRole("link", { name: item.name })).toHaveAttribute("href", item.href);
    }
  });

  it("marks Overview link as active when path is exactly /account", () => {
    vi.mocked(usePathname).mockReturnValue("/account");
    render(<AccountNav />);

    const overviewLink = screen.getByRole("link", { name: "Overview" });
    expect(overviewLink.className).toContain("text-primary");

    const ordersLink = screen.getByRole("link", { name: "Orders" });
    expect(ordersLink.className).toContain("text-muted-foreground");
  });

  it("marks subroute links as active according to pathname prefix", () => {
    vi.mocked(usePathname).mockReturnValue("/account/orders/ORD-999");
    render(<AccountNav />);

    const overviewLink = screen.getByRole("link", { name: "Overview" });
    expect(overviewLink.className).toContain("text-muted-foreground");

    const ordersLink = screen.getByRole("link", { name: "Orders" });
    expect(ordersLink.className).toContain("text-primary");
  });

  it("invokes setIsOpen(false) when a navigation item is clicked", () => {
    vi.mocked(usePathname).mockReturnValue("/account");
    render(<AccountNav />);

    const profileLink = screen.getByRole("link", { name: "Profile" });
    fireEvent.click(profileLink);

    expect(mockSetIsOpen).toHaveBeenCalledWith(false);
  });
});
