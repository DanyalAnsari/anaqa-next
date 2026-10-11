import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import OrderDetailPage, { generateMetadata } from "@/app/account/orders/[orderId]/page";
import { requireUserSession } from "@/lib/auth/server";
import { getOrderById } from "@/app/account/orders/_lib/queries";
import { notFound } from "next/navigation";

vi.mock("next/navigation", () => ({
  notFound: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
}));

vi.mock("@/lib/auth/server", () => ({
  requireUserSession: vi.fn(),
}));

vi.mock("@/app/account/orders/_lib/queries", () => ({
  getOrderById: vi.fn(),
}));

describe("OrderDetailPage Server Component", () => {
  const mockOrder = {
    id: "o1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
    orderNumber: "ORD-2026-0001",
    status: "confirmed" as const,
    shippingMethod: "standard",
    paymentMethod: "stripe" as const,
    paymentStatus: "paid" as const,
    subtotal: 250,
    shipping: 0,
    discount: 25,
    couponCode: "SAVE10",
    tax: 33.75,
    total: 258.75,
    shippingFullName: "Jane Doe",
    shippingStreet: "123 King Fahd Rd",
    shippingCity: "Riyadh",
    shippingState: "Riyadh Province",
    shippingPostalCode: "12345",
    shippingCountry: "SA",
    shippingPhone: "+966501234567",
    customerNote: "Please deliver carefully",
    createdAt: new Date("2026-01-01T12:00:00Z"),
    items: [
      {
        id: "item-1",
        title: "Classic Silk Abaya",
        sizeLabel: "M",
        variantSku: "ABY-SLK-M",
        imageUrl: null,
        quantity: 1,
        unitPrice: 250,
        totalPrice: 250,
      },
    ],
    statusHistory: [
      {
        id: "history-1",
        status: "confirmed" as const,
        note: "Order confirmed",
        occurredAt: new Date("2026-01-01T12:00:00Z"),
      },
    ],
  };

  it("renders order details, items, timeline, and shipping info properly", async () => {
    vi.mocked(requireUserSession).mockResolvedValue({
      user: { id: "user-123" } as any,
      session: {} as any,
    });
    vi.mocked(getOrderById).mockResolvedValue(mockOrder as any);

    const page = await OrderDetailPage({
      params: Promise.resolve({ orderId: mockOrder.id }),
    });
    render(page);

    expect(
      screen.getByRole("heading", { name: "Order Details" }),
    ).toBeInTheDocument();
    expect(screen.getAllByText("ORD-2026-0001").length).toBeGreaterThan(0);
    expect(screen.getByText("Classic Silk Abaya")).toBeInTheDocument();
    expect(screen.getByText("Jane Doe")).toBeInTheDocument();
    expect(screen.getByText("123 King Fahd Rd")).toBeInTheDocument();
    expect(screen.getByText("Order Timeline")).toBeInTheDocument();
    expect(screen.getByText("Please deliver carefully")).toBeInTheDocument();
  });

  it("calls notFound when order does not exist", async () => {
    vi.mocked(requireUserSession).mockResolvedValue({
      user: { id: "user-123" } as any,
      session: {} as any,
    });
    vi.mocked(getOrderById).mockResolvedValue(null);

    await expect(
      OrderDetailPage({
        params: Promise.resolve({ orderId: "non-existent" }),
      }),
    ).rejects.toThrow("NEXT_NOT_FOUND");

    expect(notFound).toHaveBeenCalled();
  });

  it("generates page metadata with order ID prefix", async () => {
    const meta = await generateMetadata({
      params: Promise.resolve({ orderId: "123456789abc" }),
    });

    expect(meta.title).toBe("Order Details #12345678 | Anaqa");
    expect(meta.description).toBe("Detailed view of your order and status tracking.");
  });
});
