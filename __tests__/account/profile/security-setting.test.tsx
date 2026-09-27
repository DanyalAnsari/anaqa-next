import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { SecuritySettings } from "@/app/account/profile/_components/security-setting";

vi.mock("@/app/account/profile/_components/change-password-dialog", () => ({
  ChangePasswordDialog: () => <button>Mock Change Password</button>,
}));

describe("SecuritySettings Component", () => {
  it("renders verified status badge when emailVerified is true", () => {
    render(
      <SecuritySettings
        user={{ email: "verified@example.com", emailVerified: true }}
      />,
    );

    expect(screen.getByText("Email Verification")).toBeInTheDocument();
    expect(screen.getByText("Your email is verified")).toBeInTheDocument();
    expect(screen.getByText("Verified")).toBeInTheDocument();
    expect(screen.getByText("Mock Change Password")).toBeInTheDocument();
  });

  it("renders verify link when emailVerified is false", () => {
    render(
      <SecuritySettings
        user={{ email: "unverified@example.com", emailVerified: false }}
      />,
    );

    expect(screen.getByText("Email Verification")).toBeInTheDocument();
    expect(screen.getByText("Please verify your email")).toBeInTheDocument();
    const verifyLink = screen.getByRole("link", { name: /verify now/i });
    expect(verifyLink).toBeInTheDocument();
    expect(verifyLink).toHaveAttribute("href", "/auth/verify-email");
  });
});
