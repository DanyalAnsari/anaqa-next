import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import WishlistPage from "@/app/account/wishlist/page";
import { requireUserSession } from "@/lib/auth/server";
import { getUserWishlist } from "@/app/account/wishlist/_lib/queries";

vi.mock("@/lib/auth/server", () => ({
  requireUserSession: vi.fn(),
}));

vi.mock("@/app/account/wishlist/_lib/queries", () => ({
  getUserWishlist: vi.fn(),
}));

vi.mock("@/app/account/wishlist/_components/wishlist-clear-button", () => ({
  WishlistClearButton: ({ itemCount }: { itemCount: number }) => (
    <button data-testid="wishlist-clear-btn">Clear {itemCount}</button>
  ),
}));

vi.mock("@/app/account/wishlist/_components/wishlist-product-card", () => ({
  WishlistProductCard: ({ item }: { item: any }) => (
    <div data-testid="wishlist-product-card">{item.product.name}</div>
  ),
}));

describe("WishlistPage Server Component", () => {
  it("renders server-side empty state when user has no wishlist items", async () => {
    vi.mocked(requireUserSession).mockResolvedValue({
      user: { id: "user-123" } as any,
      session: {} as any,
    });
    vi.mocked(getUserWishlist).mockResolvedValue([]);

    const page = await WishlistPage();
    render(page);

    expect(
      screen.getByRole("heading", { name: "My Wishlist" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Your wishlist is empty")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /continue shopping/i }),
    ).toBeInTheDocument();
    expect(
      screen.queryByTestId("wishlist-product-card"),
    ).not.toBeInTheDocument();
  });

  it("renders count, clear button, and wishlist cards when items exist", async () => {
    vi.mocked(requireUserSession).mockResolvedValue({
      user: { id: "user-123" } as any,
      session: {} as any,
    });
    vi.mocked(getUserWishlist).mockResolvedValue([
      {
        productId: "p-1",
        createdAt: new Date(),
        product: {
          id: "p-1",
          name: "Abaya",
        },
      } as any,
    ]);

    const page = await WishlistPage();
    render(page);

    expect(
      screen.getByRole("heading", { name: "My Wishlist" }),
    ).toBeInTheDocument();
    expect(screen.getByText("1 item saved")).toBeInTheDocument();
    expect(screen.getByTestId("wishlist-clear-btn")).toBeInTheDocument();
    expect(screen.getByTestId("wishlist-product-card")).toHaveTextContent(
      "Abaya",
    );
  });
});
