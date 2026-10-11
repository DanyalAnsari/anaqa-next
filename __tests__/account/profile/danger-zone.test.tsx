import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DangerZone } from "@/app/account/profile/_components/danger-zone";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

const mockPush = vi.fn();
const mockRefresh = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    refresh: mockRefresh,
  }),
}));

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock("@/lib/auth-client", () => ({
  authClient: {
    deleteUser: vi.fn(),
  },
}));

describe("DangerZone Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders DangerZone section with delete account button", () => {
    render(<DangerZone />);

    expect(
      screen.getByRole("button", { name: /delete account/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/permanently delete your account and personal data/i),
    ).toBeInTheDocument();
  });

  it("opens alert dialog when clicking Delete Account trigger", async () => {
    const user = userEvent.setup();
    render(<DangerZone />);

    const triggerBtn = screen.getByRole("button", { name: /delete account/i });
    await user.click(triggerBtn);

    expect(
      screen.getByRole("heading", { name: /delete account/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/this action cannot be undone/i),
    ).toBeInTheDocument();
  });

  it("keeps confirmation delete button disabled until DELETE is typed", async () => {
    const user = userEvent.setup();
    render(<DangerZone />);

    await user.click(screen.getByRole("button", { name: /delete account/i }));

    const confirmInput = screen.getByPlaceholderText("DELETE");
    const deleteConfirmBtn = screen.getByRole("button", {
      name: /^delete account$/i,
    });

    expect(deleteConfirmBtn).toBeDisabled();

    await user.type(confirmInput, "del");
    expect(deleteConfirmBtn).toBeDisabled();

    await user.clear(confirmInput);
    await user.type(confirmInput, "DELETE");
    expect(deleteConfirmBtn).not.toBeDisabled();
  });

  it("executes account deletion, redirects to sign-in, and triggers toast on success", async () => {
    const user = userEvent.setup();
    vi.mocked(authClient.deleteUser).mockImplementation(async (options: any) => {
      options?.fetchOptions?.onSuccess?.({} as any);
      return {} as any;
    });

    render(<DangerZone />);

    await user.click(screen.getByRole("button", { name: /delete account/i }));

    const confirmInput = screen.getByPlaceholderText("DELETE");
    await user.type(confirmInput, "DELETE");

    const deleteConfirmBtn = screen.getByRole("button", {
      name: /^delete account$/i,
    });
    await user.click(deleteConfirmBtn);

    await waitFor(() => {
      expect(authClient.deleteUser).toHaveBeenCalledWith({
        callbackURL: "/auth/sign-in",
        fetchOptions: expect.any(Object),
      });
      expect(toast.success).toHaveBeenCalledWith("Account deleted", {
        description: "Your account has been deleted successfully.",
      });
      expect(mockPush).toHaveBeenCalledWith("/auth/sign-in");
      expect(mockRefresh).toHaveBeenCalled();
    });
  });

  it("handles deletion error from authClient", async () => {
    const user = userEvent.setup();
    vi.mocked(authClient.deleteUser).mockImplementation(async (options: any) => {
      options?.fetchOptions?.onError?.({
        error: { message: "Cannot delete account with pending orders" },
      } as any);
      return {} as any;
    });

    render(<DangerZone />);

    await user.click(screen.getByRole("button", { name: /delete account/i }));

    const confirmInput = screen.getByPlaceholderText("DELETE");
    await user.type(confirmInput, "DELETE");

    const deleteConfirmBtn = screen.getByRole("button", {
      name: /^delete account$/i,
    });
    await user.click(deleteConfirmBtn);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        "Cannot delete account with pending orders",
      );
    });
  });
});
