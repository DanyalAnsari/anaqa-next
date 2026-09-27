import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ChangePasswordDialog } from "@/app/account/profile/_components/change-password-dialog";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock("@/lib/auth-client", () => ({
  authClient: {
    changePassword: vi.fn(),
  },
}));

describe("ChangePasswordDialog Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("opens the modal dialog when clicking Change button", async () => {
    const user = userEvent.setup();
    render(<ChangePasswordDialog />);

    const triggerBtn = screen.getByRole("button", { name: /^change$/i });
    await user.click(triggerBtn);

    expect(screen.getByRole("heading", { name: /change password/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/current password/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^new password/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/confirm new password/i)).toBeInTheDocument();
  });

  it("submits valid passwords and calls authClient.changePassword", async () => {
    const user = userEvent.setup();
    vi.mocked(authClient.changePassword).mockImplementation(async ({ fetchOptions }) => {
      fetchOptions?.onSuccess?.({} as any);
      return {} as any;
    });

    render(<ChangePasswordDialog />);

    await user.click(screen.getByRole("button", { name: /^change$/i }));

    await user.type(screen.getByLabelText(/current password/i), "OldPass123!");
    await user.type(screen.getByLabelText(/^new password/i), "NewP@ssword2026!");
    await user.type(screen.getByLabelText(/confirm new password/i), "NewP@ssword2026!");

    const submitBtn = screen.getByRole("button", { name: /change password/i });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(authClient.changePassword).toHaveBeenCalledWith(
        expect.objectContaining({
          currentPassword: "OldPass123!",
          newPassword: "NewP@ssword2026!",
          revokeOtherSessions: true,
        }),
      );
      expect(toast.success).toHaveBeenCalledWith("Password changed", {
        description: "You may need to sign in again on other devices.",
      });
      expect(screen.queryByRole("heading", { name: /change password/i })).not.toBeInTheDocument();
    });
  });

  it("displays error message alert when authClient returns an error", async () => {
    const user = userEvent.setup();
    vi.mocked(authClient.changePassword).mockImplementation(async ({ fetchOptions }) => {
      fetchOptions?.onError?.({
        error: { message: "Current password is incorrect" },
      } as any);
      return {} as any;
    });

    render(<ChangePasswordDialog />);

    await user.click(screen.getByRole("button", { name: /^change$/i }));

    await user.type(screen.getByLabelText(/current password/i), "WrongPass123!");
    await user.type(screen.getByLabelText(/^new password/i), "NewP@ssword2026!");
    await user.type(screen.getByLabelText(/confirm new password/i), "NewP@ssword2026!");

    const submitBtn = screen.getByRole("button", { name: /change password/i });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText("Current password is incorrect")).toBeInTheDocument();
    });
  });
});
