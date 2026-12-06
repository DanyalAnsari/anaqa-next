import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const { mockPush, mockSearchParamsGet, mockGetServerSession, mockRedirect } =
  vi.hoisted(() => ({
    mockPush: vi.fn(),
    mockSearchParamsGet: vi.fn(),
    mockGetServerSession: vi.fn(),
    mockRedirect: vi.fn((url: string) => {
      throw new Error(`NEXT_REDIRECT:${url}`);
    }),
  }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    refresh: vi.fn(),
  }),
  useSearchParams: () => ({
    get: mockSearchParamsGet,
  }),
  redirect: mockRedirect,
}));

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock("@/lib/auth-client", () => ({
  authClient: {
    signIn: {
      email: vi.fn(),
    },
    emailOtp: {
      sendVerificationOtp: vi.fn(),
      verifyEmail: vi.fn(),
    },
  },
}));

vi.mock("@/lib/auth", () => ({
  auth: {
    api: {
      getSession: mockGetServerSession,
    },
  },
}));

vi.mock("next/headers", () => ({
  headers: vi.fn().mockResolvedValue(new Headers()),
}));

import { SignInForm } from "@/app/auth/sign-in/_components/sign-in-form";
import { VerifyEmailForm } from "@/app/auth/verify-email/_components/verify-email-form";
import SignInPage from "@/app/auth/sign-in/page";
import SignUpPage from "@/app/auth/sign-up/page";
import ForgotPasswordPage from "@/app/auth/forgot-password/page";
import { authClient } from "@/lib/auth-client";

describe("Batch 4 & 6 Auth Fixes (N8, N18, 28)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
  });

  describe("Issue N8: Open redirect protection in SignInForm", () => {
    it.each([
      ["//evil.com", "/"],
      ["/\\evil.com", "/"],
      ["https://evil.com", "/"],
      ["javascript:alert(1)", "/"],
      ["/checkout?a=1", "/checkout?a=1"],
    ])(
      "redirects callbackUrl=%s safely to %s",
      async (inputCallback, expectedRedirect) => {
        const user = userEvent.setup();
        mockSearchParamsGet.mockReturnValue(inputCallback);
        vi.mocked(authClient.signIn.email).mockResolvedValue({
          data: {
            user: {
              id: "u-1",
              email: "user@example.com",
              name: "Test User",
              emailVerified: true,
              createdAt: new Date(),
              updatedAt: new Date(),
            },
            token: "tok",
          },
          error: null,
        });

        render(<SignInForm />);

        await user.type(
          screen.getByPlaceholderText(/you@example.com/i),
          "user@example.com",
        );
        await user.type(
          screen.getByPlaceholderText(/••••••••/i),
          "Password123!",
        );
        await user.click(screen.getByRole("button", { name: /sign in/i }));

        await waitFor(() => {
          expect(mockPush).toHaveBeenCalledWith(expectedRedirect);
        });
      },
    );
  });

  describe("Issue N18: Stale session cookie does not block auth pages", () => {
    it("lets revoked session open SignInPage, SignUpPage, and ForgotPasswordPage, and redirects valid sessions", async () => {
      mockGetServerSession.mockResolvedValue(null);

      await expect(SignInPage()).resolves.toBeTruthy();
      await expect(SignUpPage()).resolves.toBeTruthy();
      await expect(ForgotPasswordPage()).resolves.toBeTruthy();
      expect(mockRedirect).not.toHaveBeenCalled();

      mockGetServerSession.mockResolvedValue({
        user: { id: "u-1", email: "user@example.com" },
        session: { id: "s-1" },
      });

      await expect(SignInPage()).rejects.toThrow("NEXT_REDIRECT:/");
      await expect(SignUpPage()).rejects.toThrow("NEXT_REDIRECT:/");
      await expect(ForgotPasswordPage()).rejects.toThrow("NEXT_REDIRECT:/");
    });
  });

  describe("Issue 28: Single automatic OTP send (server only) + manual resend", () => {
    it("does not call sendVerificationOtp from SignInForm when EMAIL_NOT_VERIFIED occurs", async () => {
      const user = userEvent.setup();
      mockSearchParamsGet.mockReturnValue(null);
      vi.mocked(authClient.signIn.email).mockResolvedValue({
        data: null,
        error: {
          code: "EMAIL_NOT_VERIFIED",
          message: "Email is not verified",
          status: 403,
          statusText: "Forbidden",
        },
      });

      render(<SignInForm />);

      await user.type(
        screen.getByPlaceholderText(/you@example.com/i),
        "unverified@example.com",
      );
      await user.type(screen.getByPlaceholderText(/••••••••/i), "Password123!");
      await user.click(screen.getByRole("button", { name: /sign in/i }));

      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith("/auth/verify-email");
      });
      expect(authClient.emailOtp.sendVerificationOtp).not.toHaveBeenCalled();
    });

    it("does not auto-send OTP on VerifyEmailForm mount, but sends on manual Resend click", async () => {
      const user = userEvent.setup();
      sessionStorage.setItem("pendingVerificationEmail", "verify@example.com");
      vi.mocked(authClient.emailOtp.sendVerificationOtp).mockResolvedValue({
        data: { success: true },
        error: null,
      });

      render(<VerifyEmailForm />);

      expect(authClient.emailOtp.sendVerificationOtp).not.toHaveBeenCalled();

      await user.click(screen.getByRole("button", { name: /resend code/i }));

      await waitFor(() => {
        expect(authClient.emailOtp.sendVerificationOtp).toHaveBeenCalledTimes(
          1,
        );
        expect(authClient.emailOtp.sendVerificationOtp).toHaveBeenCalledWith({
          email: "verify@example.com",
          type: "email-verification",
        });
      });
    });
  });
});
