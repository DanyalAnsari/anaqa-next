import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SignInForm } from "@/app/auth/sign-in/_components/sign-in-form";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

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
    signIn: {
      email: vi.fn(),
    },
    emailOtp: {
      sendVerificationOtp: vi.fn(),
    },
  },
}));

describe("SignInForm Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
  });

  it("renders email and password inputs and submit button", () => {
    render(<SignInForm />);

    expect(screen.getByPlaceholderText(/you@example.com/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/••••••••/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /sign in/i }),
    ).toBeInTheDocument();
  });

  it("submits form with valid credentials and triggers success toast", async () => {
    const user = userEvent.setup();
    vi.mocked(authClient.signIn.email).mockResolvedValue({
      data: {
        user: {
          id: "u-1",
          email: "user@example.com",
          name: "John Doe",
          emailVerified: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        token: "session-token",
      },
      error: null,
    });

    render(<SignInForm />);

    await user.type(
      screen.getByPlaceholderText(/you@example.com/i),
      "user@example.com",
    );
    await user.type(screen.getByPlaceholderText(/••••••••/i), "Password123!");
    await user.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() => {
      expect(authClient.signIn.email).toHaveBeenCalledWith({
        email: "user@example.com",
        password: "Password123!",
        callbackURL: "/",
      });
      expect(toast.success).toHaveBeenCalledWith("Welcome back, John Doe!");
    });
  });

  it("handles unverified email error by requesting OTP and routing to verify-email", async () => {
    const user = userEvent.setup();
    vi.mocked(authClient.signIn.email).mockResolvedValue({
      data: null,
      error: {
        code: "EMAIL_NOT_VERIFIED",
        message: "Email is not verified",
        status: 403,
        statusText: "Forbidden",
      },
    });
    vi.mocked(authClient.emailOtp.sendVerificationOtp).mockResolvedValue(
      {} as any,
    );

    render(<SignInForm />);

    await user.type(
      screen.getByPlaceholderText(/you@example.com/i),
      "unverified@example.com",
    );
    await user.type(screen.getByPlaceholderText(/••••••••/i), "Password123!");
    await user.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() => {
      expect(authClient.emailOtp.sendVerificationOtp).toHaveBeenCalledWith({
        email: "unverified@example.com",
        type: "email-verification",
      });
      expect(sessionStorage.getItem("pendingVerificationEmail")).toBe(
        "unverified@example.com",
      );
      expect(mockPush).toHaveBeenCalledWith("/auth/verify-email");
    });
  });

  it("shows error toast when sign in fails with invalid credentials", async () => {
    const user = userEvent.setup();
    vi.mocked(authClient.signIn.email).mockResolvedValue({
      data: null,
      error: {
        code: "INVALID_CREDENTIALS",
        message: "Invalid email or password",
        status: 401,
        statusText: "Unauthorized",
      },
    });

    render(<SignInForm />);

    await user.type(
      screen.getByPlaceholderText(/you@example.com/i),
      "wrong@example.com",
    );
    await user.type(screen.getByPlaceholderText(/••••••••/i), "WrongPassword!");
    await user.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith("Invalid email or password");
    });
  });
});
