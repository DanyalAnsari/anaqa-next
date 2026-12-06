import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { VerifyEmailForm } from "@/app/auth/verify-email/_components/verify-email-form";
import { authClient } from "@/lib/auth-client";

const mockPush = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    refresh: vi.fn(),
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
    emailOtp: {
      sendVerificationOtp: vi.fn(),
      verifyEmail: vi.fn(),
    },
  },
}));

describe("VerifyEmailForm Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
  });

  it("shows default description when no email is found in session", () => {
    render(<VerifyEmailForm />);

    expect(
      screen.getByText(
        /We sent a 6-digit verification code to your email address/i,
      ),
    ).toBeInTheDocument();
  });

  it("does not auto-send OTP on mount when pending email exists, and sends on manual resend", async () => {
    const user = userEvent.setup();
    sessionStorage.setItem("pendingVerificationEmail", "verify@example.com");
    vi.mocked(authClient.emailOtp.sendVerificationOtp).mockResolvedValue(
      {} as any,
    );

    render(<VerifyEmailForm />);

    expect(authClient.emailOtp.sendVerificationOtp).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: /resend code/i }));

    await waitFor(() => {
      expect(authClient.emailOtp.sendVerificationOtp).toHaveBeenCalledWith({
        email: "verify@example.com",
        type: "email-verification",
      });
    });
  });

  it("verifies OTP and shows success state", async () => {
    const user = userEvent.setup();
    sessionStorage.setItem("pendingVerificationEmail", "verify@example.com");
    vi.mocked(authClient.emailOtp.sendVerificationOtp).mockResolvedValue(
      {} as any,
    );
    vi.mocked(authClient.emailOtp.verifyEmail).mockResolvedValue({
      data: {
        user: { id: "u-1", email: "verify@example.com", name: "User" },
      },
      error: null,
    } as any);

    render(<VerifyEmailForm />);

    const otpInput = screen.getByRole("textbox");
    await user.type(otpInput, "123456");

    await waitFor(() => {
      expect(authClient.emailOtp.verifyEmail).toHaveBeenCalledWith({
        email: "verify@example.com",
        otp: "123456",
      });
      expect(screen.getByText(/email verified!/i)).toBeInTheDocument();
    });
  });

  it("handles incorrect OTP verification error", async () => {
    const user = userEvent.setup();
    sessionStorage.setItem("pendingVerificationEmail", "verify@example.com");
    vi.mocked(authClient.emailOtp.sendVerificationOtp).mockResolvedValue(
      {} as any,
    );
    vi.mocked(authClient.emailOtp.verifyEmail).mockResolvedValue({
      data: null,
      error: {
        message: "Invalid OTP code",
      },
    } as any);

    render(<VerifyEmailForm />);

    const otpInput = screen.getByRole("textbox");
    await user.type(otpInput, "000000");

    await waitFor(() => {
      expect(screen.getByText("Invalid OTP code")).toBeInTheDocument();
    });
  });
});
