import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { RecentOrders } from "@/app/account/_components/recent-orders";
import { getRecentOrders } from "@/app/account/orders/_lib/queries";

vi.mock("@/app/account/orders/_lib/queries", () => ({
  getRecentOrders: vi.fn(),
}));

describe("RecentOrders Component", () => {
  const userId = "usr_123";

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders empty state when user has no recent orders", async () => {
    vi.mocked(getRecentOrders).mockResolvedValue([]);

    const component = await RecentOrders({ userId });
    render(component);

    expect(getRecentOrders).toHaveBeenCalledWith(userId, 3);
    expect(screen.getByText("No Orders Yet")).toBeInTheDocument();
    expect(
      screen.getByText("Start shopping to see your orders here."),
    ).toBeInTheDocument();
  });

  it("renders recent orders list with singular/plural item count and status badge", async () => {
    const mockOrders = [
      {
        id: "ord_1",
        orderNumber: "ORD-1001",
        status: "delivered" as const,
        total: 150.00,
        createdAt: new Date("2026-03-01T10:00:00Z"),
        itemCount: 1,
      },
      {
        id: "ord_2",
        orderNumber: "ORD-1002",
        status: "processing" as const,
        total: 320.50,
        createdAt: new Date("2026-03-05T12:00:00Z"),
        itemCount: 2,
      },
    ];

    vi.mocked(getRecentOrders).mockResolvedValue(mockOrders);

    const component = await RecentOrders({ userId });
    render(component);

    expect(screen.getByText("ORD-1001")).toBeInTheDocument();
    expect(screen.getByText("ORD-1002")).toBeInTheDocument();

    const link1 = screen.getByRole("link", { name: /ORD-1001/ });
    expect(link1).toHaveAttribute("href", "/account/orders/ord_1");

    // Check item pluralization
    expect(screen.getByText(/1 item/i)).toBeInTheDocument();
    expect(screen.getByText(/2 items/i)).toBeInTheDocument();

    // Check statuses
    expect(screen.getByText("Delivered")).toBeInTheDocument();
    expect(screen.getByText("Processing")).toBeInTheDocument();
  });
});
