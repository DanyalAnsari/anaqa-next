import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Badge } from "@/components/ui/badge";

describe("components/ui/badge", () => {
  it("renders children text correctly", () => {
    render(<Badge>Featured</Badge>);
    expect(screen.getByText("Featured")).toBeInTheDocument();
  });

  it("applies variant data attributes and classes", () => {
    render(<Badge variant="secondary">In Stock</Badge>);
    const badge = screen.getByText("In Stock");
    expect(badge).toHaveAttribute("data-variant", "secondary");
  });
});
