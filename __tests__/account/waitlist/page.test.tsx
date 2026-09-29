import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import WaitlistPage from "@/app/account/waitlist/page";
import { requireUserSession } from "@/lib/auth/server";
import { getUserWaitlist } from "@/app/account/waitlist/_lib/queries";

vi.mock("@/lib/auth/server", () => ({
  requireUserSession: vi.fn(),
}));

vi.mock("@/app/account/waitlist/_lib/queries", () => ({
  getUserWaitlist: vi.fn(),
}));

vi.mock("@/app/account/waitlist/_components/waitlist-item-card", () => ({
  WaitlistItemCard: ({ item }: { item: any }) => (
    <div data-testid="waitlist-item-card">{item.productName}</div>
  ),
}));

describe("WaitlistPage Server Component", () => {
  it("renders server-side empty state when user has no waitlist items", async () => {
    vi.mocked(requireUserSession).mockResolvedValue({
      user: { id: "user-123" } as any,
      session: {} as any,
    });
    vi.mocked(getUserWaitlist).mockResolvedValue([]);

    const page = await WaitlistPage();
    render(page);

    expect(
      screen.getByRole("heading", { name: "My Waitlist" }),
    ).toBeInTheDocument();
    expect(screen.getByText("No Waitlist Items")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /browse products/i }),
    ).toBeInTheDocument();
    expect(
      screen.queryByTestId("waitlist-item-card"),
    ).not.toBeInTheDocument();
  });

  it("renders active and notified waitlist sections when items exist", async () => {
    vi.mocked(requireUserSession).mockResolvedValue({
      user: { id: "user-123" } as any,
      session: {} as any,
    });
    vi.mocked(getUserWaitlist).mockResolvedValue([
      {
        id: "w-1",
        productName: "Waiting Item",
        notified: false,
      } as any,
      {
        id: "w-2",
        productName: "Notified Item",
        notified: true,
      } as any,
    ]);

    const page = await WaitlistPage();
    render(page);

    expect(
      screen.getByRole("heading", { name: "My Waitlist" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Waiting")).toBeInTheDocument();
    expect(screen.getByText("Notified")).toBeInTheDocument();
    expect(screen.getAllByTestId("waitlist-item-card")).toHaveLength(2);
  });
});
