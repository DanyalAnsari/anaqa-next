import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { CopyOrderNumber } from "@/app/(store)/checkout/[orderId]/_components/copy-order-number";
import { CartStoreProvider, useCartStore } from "@/components/providers/cart-store-provider";
import type { CartItemData } from "@/app/(store)/cart/_lib/types";

function CartInspector() {
  const items = useCartStore((s) => s.items);
  return <div data-testid="cart-count">{items.length}</div>;
}

describe("CopyOrderNumber component (Issue N5 regression test)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it("does not clear cart items when rendering the order confirmation page", () => {
    const mockCartItem: CartItemData = {
      id: "item-1",
      variantId: "var-1",
      productId: "prod-1",
      sku: "SKU-1",
      size: "M",
      quantity: 2,
      price: 150,
      productName: "Silk Abaya",
      productSlug: "silk-abaya",
      productIsActive: true,
      currentStock: 10,
      imageFilePath: null,
      imageAlt: "Silk Abaya",
    };

    const initialCart = {
      items: [mockCartItem],
      isDrawerOpen: false,
      couponCode: null,
      status: "idle" as const,
      error: null,
    };

    render(
      <CartStoreProvider initialState={initialCart}>
        <CopyOrderNumber orderNumber="ORD-12345" />
        <CartInspector />
      </CartStoreProvider>,
    );

    // Opening an old confirmation page must NOT empty the current cart
    expect(screen.getByTestId("cart-count").textContent).toBe("1");
  });
});
