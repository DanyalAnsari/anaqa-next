import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { WishlistClearButton } from "@/app/account/wishlist/_components/wishlist-clear-button";
import { WishlistProductCard } from "@/app/account/wishlist/_components/wishlist-product-card";
import {
  removeFromWishlist,
  clearWishlist,
} from "@/app/account/wishlist/_lib/actions";

vi.mock("@/app/account/wishlist/_lib/actions", () => ({
  removeFromWishlist: vi.fn(),
  clearWishlist: vi.fn(),
}));

vi.mock("@/components/shared/product-card", () => ({
  ProductCard: ({ product }: { product: any }) => (
    <div data-testid="product-card">
      {product.name} - ${product.price}
    </div>
  ),
}));

describe("Wishlist Components", () => {
  const item = {
    productId: "11111111-1111-4111-8111-111111111111",
    createdAt: new Date(),
    product: {
      id: "11111111-1111-4111-8111-111111111111",
      name: "Luxury Silk Abaya",
      slug: "luxury-silk-abaya",
      price: 299,
      comparePrice: 350,
      isActive: true,
      totalStock: 5,
      averageRating: 5,
      reviewCount: 10,
      image: {
        filePath: "/images/silk.jpg",
        altText: "Silk Abaya",
      },
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(removeFromWishlist).mockResolvedValue({ success: true });
    vi.mocked(clearWishlist).mockResolvedValue({ success: true });
  });

  describe("WishlistProductCard", () => {
    it("renders ProductCard with remove button", () => {
      render(<WishlistProductCard item={item} />);

      expect(screen.getByTestId("product-card")).toHaveTextContent(
        "Luxury Silk Abaya - $299",
      );
      expect(
        screen.getByRole("button", { name: /remove from wishlist/i }),
      ).toBeInTheDocument();
    });

    it("triggers removeFromWishlist when remove button is clicked", async () => {
      render(<WishlistProductCard item={item} />);

      const removeBtn = screen.getByRole("button", {
        name: /remove from wishlist/i,
      });
      await act(async () => {
        fireEvent.click(removeBtn);
      });

      expect(removeFromWishlist).toHaveBeenCalledWith(item.productId);
    });
  });

  describe("WishlistClearButton", () => {
    it("opens confirmation dialog when clicking Clear All", () => {
      render(<WishlistClearButton itemCount={3} />);

      const clearBtn = screen.getByRole("button", { name: /clear all/i });
      fireEvent.click(clearBtn);

      expect(screen.getByText("Clear Wishlist")).toBeInTheDocument();
      expect(
        screen.getByText(/are you sure you want to remove all 3 items/i),
      ).toBeInTheDocument();
    });
  });
});
