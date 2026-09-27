import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import OrdersPage from "@/app/account/orders/page";
import { requireUserSession } from "@/lib/auth/server";
import { getUserOrders } from "@/app/account/orders/_lib/queries";

vi.mock("@/lib/auth/server", () => ({
  requireUserSession: vi.fn(),
}));

vi.mock("@/app/account/orders/_lib/queries", () => ({
  getUserOrders: vi.fn(),
}));

vi.mock("@/app/account/orders/_components/orders-client", () => ({
  OrdersClient: ({ orders }: { orders: any[] }) => (
    <div data-testid="orders-client">Orders Count: {orders.length}</div>
  ),
}));

describe("OrdersPage Server Component", () => {
  it("renders Order History header and passes fetched orders to OrdersClient", async () => {
    vi.mocked(requireUserSession).mockResolvedValue({
      user: { id: "user-123" } as any,
      session: {} as any,
    });
    vi.mocked(getUserOrders).mockResolvedValue([
      {
        id: "order-1",
        orderNumber: "ORD-001",
      } as any,
    ]);

    const page = await OrdersPage();
    render(page);

    expect(
      screen.getByRole("heading", { name: "Order History" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("View and track all your orders."),
    ).toBeInTheDocument();
    expect(screen.getByTestId("orders-client")).toHaveTextContent(
      "Orders Count: 1",
    );
  });
});
