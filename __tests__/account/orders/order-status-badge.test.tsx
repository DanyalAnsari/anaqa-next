import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { OrderStatusBadge } from "@/app/account/orders/_components/order-status-badge";
import OrderNotFound from "@/app/account/orders/[orderId]/not-found";

describe("OrderStatusBadge Component", () => {
  it("renders status badge for pending", () => {
    render(<OrderStatusBadge status="pending" />);
    expect(screen.getByText("Pending")).toBeInTheDocument();
  });

  it("renders status badge for confirmed", () => {
    render(<OrderStatusBadge status="confirmed" />);
    expect(screen.getByText("Confirmed")).toBeInTheDocument();
  });

  it("renders status badge for processing", () => {
    render(<OrderStatusBadge status="processing" />);
    expect(screen.getByText("Processing")).toBeInTheDocument();
  });

  it("renders status badge for shipped", () => {
    render(<OrderStatusBadge status="shipped" />);
    expect(screen.getByText("Shipped")).toBeInTheDocument();
  });

  it("renders status badge for delivered", () => {
    render(<OrderStatusBadge status="delivered" />);
    expect(screen.getByText("Delivered")).toBeInTheDocument();
  });

  it("renders status badge for cancelled", () => {
    render(<OrderStatusBadge status="cancelled" />);
    expect(screen.getByText("Cancelled")).toBeInTheDocument();
  });

  it("renders without icon when showIcon is false", () => {
    const { container } = render(
      <OrderStatusBadge status="delivered" showIcon={false} />,
    );
    expect(screen.getByText("Delivered")).toBeInTheDocument();
    expect(container.querySelector("svg")).toBeNull();
  });

  it("falls back gracefully for unknown status", () => {
    render(<OrderStatusBadge status={"custom_status" as any} />);
    expect(screen.getByText("custom_status")).toBeInTheDocument();
  });
});

describe("OrderNotFound Component", () => {
  it("renders not found messaging and back link", () => {
    render(<OrderNotFound />);
    expect(screen.getByText("Order Not Found")).toBeInTheDocument();
    expect(
      screen.getByText(/This order doesn't exist or you don't have permission/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /back to orders/i }),
    ).toHaveAttribute("href", "/account/orders");
  });
});
