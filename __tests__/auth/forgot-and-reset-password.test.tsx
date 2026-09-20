import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ForgotPasswordForm } from "@/app/auth/_components/forgot-password-form";
import { ResetPasswordForm } from "@/app/auth/_components/reset-password-form";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

const mockSearchParams = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    refresh: vi.fn(),
  }),
  useSearchParams: () => ({
    get: mockSearchParams,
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
    requestPasswordReset: vi.fn(),
    resetPassword: vi.fn(),
  },
}));

describe("ForgotPasswordForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("submits password reset request and displays confirmation state", async () => {
    const user = userEvent.setup();
    vi.mocked(authClient.requestPasswordReset).mockResolvedValue({
      data: { status: true },
      error: null,
    });

    render(<ForgotPasswordForm />);

    await user.type(
      screen.getByPlaceholderText(/you@example.com/i),
      "reset@example.com",
    );
    await user.click(screen.getByRole("button", { name: /send reset link/i }));

    await waitFor(() => {
      expect(authClient.requestPasswordReset).toHaveBeenCalledWith({
        email: "reset@example.com",
        redirectTo: "/auth/reset-password",
      });
      expect(screen.getByText(/check your email/i)).toBeInTheDocument();
      expect(screen.getByText("reset@example.com")).toBeInTheDocument();
    });
  });
});

describe("ResetPasswordForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows error when reset token is missing from search params", () => {
    mockSearchParams.mockReturnValue(null);

    render(<ResetPasswordForm />);

    expect(screen.getByText(/missing reset token/i)).toBeInTheDocument();
  });

  it("successfully resets password with valid token and inputs", async () => {
    const user = userEvent.setup();
    mockSearchParams.mockReturnValue("valid-reset-token");
    vi.mocked(authClient.resetPassword).mockResolvedValue({
      data: { status: true },
      error: null,
    });

    render(<ResetPasswordForm />);

    const inputs = screen.getAllByPlaceholderText(/••••••••/i);
    await user.type(inputs[0], "NewStrongPass123!");
    await user.type(inputs[1], "NewStrongPass123!");

    await user.click(screen.getByRole("button", { name: /reset password/i }));

    await waitFor(() => {
      expect(authClient.resetPassword).toHaveBeenCalledWith({
        newPassword: "NewStrongPass123!",
        token: "valid-reset-token",
      });
      expect(
        screen.getByRole("heading", { name: /password reset/i }),
      ).toBeInTheDocument();
      expect(
        screen.getByText(/your password has been reset successfully/i),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("link", { name: /sign in/i }),
      ).toBeInTheDocument();
    });
  });
});
