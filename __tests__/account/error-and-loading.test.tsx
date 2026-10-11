import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import AccountLoading from "@/app/account/loading";
import AccountError from "@/app/account/error";
import OrderNotFound from "@/app/account/orders/[orderId]/not-found";

describe("Account Error, Loading, and Not-Found Boundaries", () => {
  it("renders AccountLoading skeleton containers", () => {
    const { container } = render(<AccountLoading />);
    expect(container.querySelectorAll(".animate-pulse").length).toBeGreaterThan(0);
  });

  it("renders AccountError, logs the error, and executes reset on button click", () => {
    const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const resetMock = vi.fn();
    const testError = new Error("Account loading failed");

    render(<AccountError error={testError} reset={resetMock} />);

    expect(consoleErrorSpy).toHaveBeenCalledWith(testError);
    expect(
      screen.getByRole("heading", { name: "Unable to load this page" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Please try again/i)).toBeInTheDocument();

    const tryAgainBtn = screen.getByRole("button", { name: "Try again" });
    fireEvent.click(tryAgainBtn);
    expect(resetMock).toHaveBeenCalledTimes(1);

    consoleErrorSpy.mockRestore();
  });

  it("renders OrderNotFound with proper message and navigation link", () => {
    render(<OrderNotFound />);

    expect(
      screen.getByRole("heading", { name: "Order Not Found" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/This order doesn't exist or you don't have permission to view it\./i),
    ).toBeInTheDocument();

    const backLink = screen.getByRole("link", { name: /Back to Orders/i });
    expect(backLink).toHaveAttribute("href", "/account/orders");
  });
});
