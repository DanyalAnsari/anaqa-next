import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import {
  Empty,
  EmptyMedia,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
} from "@/components/ui/empty";

describe("Empty Component", () => {
  it("renders all compound subcomponents properly", () => {
    render(
      <Empty>
        <EmptyMedia data-testid="empty-media">
          <span>Icon</span>
        </EmptyMedia>
        <EmptyHeader>
          <EmptyTitle>No Items Found</EmptyTitle>
          <EmptyDescription>Try adjusting your search criteria.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <button>Reset</button>
        </EmptyContent>
      </Empty>,
    );

    expect(screen.getByText("No Items Found")).toBeInTheDocument();
    expect(
      screen.getByText("Try adjusting your search criteria."),
    ).toBeInTheDocument();
    expect(screen.getByTestId("empty-media")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reset" })).toBeInTheDocument();
  });
});
