import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SignUpForm } from "@/app/auth/sign-up/_components/sign-up-form";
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
    signUp: {
      email: vi.fn(),
    },
  },
}));

describe("SignUpForm Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
  });

  it("renders all sign-up input fields and submit button", () => {
    render(<SignUpForm />);

    expect(screen.getByPlaceholderText(/john doe/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/you@example.com/i)).toBeInTheDocument();
    expect(screen.getAllByPlaceholderText(/••••••••/i)).toHaveLength(2);
    expect(
      screen.getByRole("button", { name: /create account/i }),
    ).toBeInTheDocument();
  });

  it("submits registration and triggers onSuccess callback", async () => {
    const user = userEvent.setup();

    vi.mocked(authClient.signUp.email).mockImplementation(
      async (options: any) => {
        options.fetchOptions?.onSuccess?.({
          data: {
            user: {
              id: "user-123",
              email: "newuser@example.com",
              name: "Jane Doe",
            },
          },
        });
        return {} as any;
      },
    );

    render(<SignUpForm />);

    await user.type(screen.getByPlaceholderText(/john doe/i), "Jane Doe");
    await user.type(
      screen.getByPlaceholderText(/you@example.com/i),
      "newuser@example.com",
    );
    const passwordInputs = screen.getAllByPlaceholderText(/••••••••/i);
    await user.type(passwordInputs[0], "SecurePass123!");
    await user.type(passwordInputs[1], "SecurePass123!");

    await user.click(screen.getByRole("button", { name: /create account/i }));

    await waitFor(() => {
      expect(authClient.signUp.email).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Jane Doe",
          email: "newuser@example.com",
          password: "SecurePass123!",
        }),
      );
      expect(toast.success).toHaveBeenCalledWith(
        "Account created!",
        expect.objectContaining({
          description: "Please check your email to verify your account.",
        }),
      );
      expect(sessionStorage.getItem("pendingVerificationEmail")).toBe(
        "newuser@example.com",
      );
      expect(mockPush).toHaveBeenCalledWith("/auth/verify-email");
    });
  });

  it("handles onError callback with message", async () => {
    const user = userEvent.setup();

    vi.mocked(authClient.signUp.email).mockImplementation(
      async (options: any) => {
        options.fetchOptions?.onError?.({
          error: { message: "Email already in use" },
        });
        return {} as any;
      },
    );

    render(<SignUpForm />);

    await user.type(screen.getByPlaceholderText(/john doe/i), "Jane Doe");
    await user.type(
      screen.getByPlaceholderText(/you@example.com/i),
      "existing@example.com",
    );
    const passwordInputs = screen.getAllByPlaceholderText(/••••••••/i);
    await user.type(passwordInputs[0], "SecurePass123!");
    await user.type(passwordInputs[1], "SecurePass123!");

    await user.click(screen.getByRole("button", { name: /create account/i }));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith("Email already in use");
    });
  });
});
