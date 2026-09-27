import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import ProfilePage from "@/app/account/profile/page";
import { requireUserSession } from "@/lib/auth/server";
import type { User } from "@/lib/auth";

vi.mock("@/lib/auth/server", () => ({
  requireUserSession: vi.fn(),
}));

vi.mock("@/app/account/profile/_components/avatar-upload", () => ({
  AvatarUpload: ({ user }: { user: User }) => (
    <div data-testid="avatar-upload">AvatarUpload for {user.name}</div>
  ),
}));

vi.mock("@/app/account/profile/_components/profile-form", () => ({
  ProfileForm: ({ user }: { user: User }) => (
    <div data-testid="profile-form">ProfileForm for {user.name}</div>
  ),
}));

vi.mock("@/app/account/profile/_components/security-setting", () => ({
  SecuritySettings: ({ user }: { user: User }) => (
    <div data-testid="security-settings">SecuritySettings for {user.email}</div>
  ),
}));

vi.mock("@/app/account/profile/_components/danger-zone", () => ({
  DangerZone: () => <div data-testid="danger-zone">DangerZone</div>,
}));

describe("ProfilePage Server Component", () => {
  const mockUser: User = {
    id: "user-123",
    name: "Danyal Ansari",
    email: "danyal@example.com",
    emailVerified: true,
    image: null,
    phone: null,
    role: "customer",
    banned: false,
    banReason: null,
    banExpires: null,
    orderUpdates: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders profile page with personal information, tabs, and security sections", async () => {
    vi.mocked(requireUserSession).mockResolvedValue({
      user: mockUser,
      session: {} as any,
    });

    const page = await ProfilePage();
    render(page);

    expect(
      screen.getByRole("heading", { name: "Profile Settings" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Profile" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Security" })).toBeInTheDocument();

    expect(screen.getByTestId("avatar-upload")).toBeInTheDocument();
    expect(screen.getByTestId("profile-form")).toBeInTheDocument();
  });
});
