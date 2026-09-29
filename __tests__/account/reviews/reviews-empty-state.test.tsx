import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ReviewsEmptyState } from "@/app/account/reviews/_components/reviews-empty-state";

describe("ReviewsEmptyState Component", () => {
  it("renders initial empty state with link to shop", () => {
    render(<ReviewsEmptyState variant="initial" />);

    expect(screen.getByText("No Reviews Yet")).toBeInTheDocument();
    expect(
      screen.getByText(/After receiving your orders, you can share your experience/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /start shopping/i }),
    ).toHaveAttribute("href", "/shop");
  });

  it("renders filtered empty state with clear filters button", () => {
    const handleClear = vi.fn();
    render(
      <ReviewsEmptyState variant="filtered" onClearFilters={handleClear} />,
    );

    expect(screen.getByText("No matching reviews")).toBeInTheDocument();
    expect(
      screen.getByText("No reviews match your active filter criteria."),
    ).toBeInTheDocument();

    const clearBtn = screen.getByRole("button", { name: /clear filters/i });
    expect(clearBtn).toBeInTheDocument();
    fireEvent.click(clearBtn);
    expect(handleClear).toHaveBeenCalledTimes(1);
  });
});
