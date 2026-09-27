import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { OrdersClient } from "@/app/account/orders/_components/orders-client";
import type { OrderDTO } from "@/app/account/orders/_lib/dto";

describe("OrdersClient Component", () => {
  const mockOrders: OrderDTO[] = [
    {
      id: "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
      orderNumber: "ORD-1001",
      userId: "u1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
      status: "pending",
      paymentStatus: "pending",
      paymentMethod: "cod",
      subtotal: 100,
      shipping: 10,
      discount: 0,
      tax: 15,
      total: 125,
      shippingFullName: "John Doe",
      shippingPhone: "+966501111111",
      shippingStreet: "Olaya Street",
      shippingCity: "Riyadh",
      shippingState: "Riyadh",
      shippingPostalCode: "11111",
      shippingCountry: "SA",
      shippingMethod: "standard",
      stripePaymentIntentId: null,
      paidAt: null,
      couponCode: null,
      couponDiscountType: null,
      couponDiscountValue: null,
      customerNote: null,
      adminNote: null,
      createdAt: new Date("2026-01-01T10:00:00Z"),
      updatedAt: new Date("2026-01-01T10:00:00Z"),
      items: [
        {
          id: "item-1",
          orderId: "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
          productVariantId: null,
          variantSku: "SKU-1",
          title: "Embroidered Abaya",
          sizeLabel: "M",
          imageUrl: null,
          quantity: 1,
          unitPrice: 100,
          totalPrice: 100,
        },
      ],
    },
    {
      id: "b1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
      orderNumber: "ORD-2002",
      userId: "u1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
      status: "delivered",
      paymentStatus: "paid",
      paymentMethod: "card",
      subtotal: 200,
      shipping: 0,
      discount: 20,
      tax: 27,
      total: 207,
      shippingFullName: "John Doe",
      shippingPhone: "+966501111111",
      shippingStreet: "Olaya Street",
      shippingCity: "Riyadh",
      shippingState: "Riyadh",
      shippingPostalCode: "11111",
      shippingCountry: "SA",
      shippingMethod: "express",
      stripePaymentIntentId: "pi_999",
      paidAt: new Date("2026-01-02T10:00:00Z"),
      couponCode: "SAVE20",
      couponDiscountType: "fixed",
      couponDiscountValue: 20,
      customerNote: null,
      adminNote: null,
      createdAt: new Date("2026-01-02T10:00:00Z"),
      updatedAt: new Date("2026-01-02T10:00:00Z"),
      items: [
        {
          id: "item-2",
          orderId: "b1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
          productVariantId: null,
          variantSku: "SKU-2",
          title: "Silk Kaftan",
          sizeLabel: "L",
          imageUrl: null,
          quantity: 1,
          unitPrice: 200,
          totalPrice: 200,
        },
      ],
    },
  ];

  it("renders empty state with Start Shopping button when order list is empty", () => {
    render(<OrdersClient orders={[]} />);

    expect(screen.getByText("No Orders Yet")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /start shopping/i }),
    ).toBeInTheDocument();
  });

  it("renders order table when orders exist", () => {
    render(<OrdersClient orders={mockOrders} />);

    expect(screen.getAllByText("ORD-1001").length).toBeGreaterThan(0);
    expect(screen.getAllByText("ORD-2002").length).toBeGreaterThan(0);
  });

  it("filters orders by search query across order numbers and item titles", async () => {
    const user = userEvent.setup();
    render(<OrdersClient orders={mockOrders} />);

    const searchInput = screen.getByPlaceholderText(
      /search by order number or product/i,
    );
    await user.type(searchInput, "Silk");

    expect(screen.queryByText("ORD-1001")).not.toBeInTheDocument();
    expect(screen.getAllByText("ORD-2002").length).toBeGreaterThan(0);
  });

  it("shows empty search result state when filter matches nothing and allows clearing", async () => {
    const user = userEvent.setup();
    render(<OrdersClient orders={mockOrders} />);

    const searchInput = screen.getByPlaceholderText(
      /search by order number or product/i,
    );
    await user.type(searchInput, "NonexistentProduct");

    expect(
      screen.getByText("No orders match your search."),
    ).toBeInTheDocument();

    const clearButtons = screen.getAllByRole("button", {
      name: /clear filters/i,
    });
    expect(clearButtons.length).toBeGreaterThan(0);
    await user.click(clearButtons[0]);

    expect(screen.getAllByText("ORD-1001").length).toBeGreaterThan(0);
  });
});
