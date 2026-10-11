import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { QuickLinks } from "@/app/account/_components/quick-links";

describe("QuickLinks Component", () => {
  it("renders all 6 navigation cards with proper names, descriptions, and links", () => {
    render(<QuickLinks />);

    const expectedLinks = [
      { name: "Profile Settings", desc: "Update your personal information", href: "/account/profile" },
      { name: "My Addresses", desc: "Manage shipping addresses", href: "/account/addresses" },
      { name: "Order History", desc: "View past orders and track current ones", href: "/account/orders" },
      { name: "Wishlist", desc: "Products you've saved for later", href: "/account/wishlist" },
      { name: "My Reviews", desc: "View and manage your product reviews", href: "/account/reviews" },
      { name: "My Waitlist", desc: "Items you're waiting to come back in stock", href: "/account/waitlist" },
    ];

    for (const item of expectedLinks) {
      expect(screen.getByRole("heading", { name: item.name })).toBeInTheDocument();
      expect(screen.getByText(item.desc)).toBeInTheDocument();
      const card = screen.getByRole("link", { name: new RegExp(item.name) });
      expect(card).toHaveAttribute("href", item.href);
    }
  });
});
