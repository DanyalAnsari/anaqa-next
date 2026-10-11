import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ProfileForm } from "@/app/account/profile/_components/profile-form";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";
import type { User } from "@/lib/auth";

const mockRefresh = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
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
    updateUser: vi.fn(),
  },
}));

describe("ProfileForm Component", () => {
  const mockUser: User = {
    id: "u-123",
    name: "Danyal Ansari",
    email: "danyal@example.com",
    emailVerified: true,
    image: null,
    phone: "+15551234567",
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

  it("renders profile details with inputs disabled initially in view mode", () => {
    render(<ProfileForm user={mockUser} />);

    const firstNameInput = screen.getByLabelText(/first name/i);
    const lastNameInput = screen.getByLabelText(/last name/i);
    const emailInput = screen.getByLabelText(/email address/i);
    const phoneInput = screen.getByLabelText(/phone number/i);

    expect(firstNameInput).toHaveValue("Danyal");
    expect(firstNameInput).toBeDisabled();

    expect(lastNameInput).toHaveValue("Ansari");
    expect(lastNameInput).toBeDisabled();

    expect(emailInput).toHaveValue("danyal@example.com");
    expect(emailInput).toBeDisabled();

    expect(phoneInput).toHaveValue("+15551234567");
    expect(phoneInput).toBeDisabled();

    expect(
      screen.getByRole("button", { name: /edit profile/i }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /save changes/i })).not.toBeInTheDocument();
  });

  it("enables input fields when clicking 'Edit Profile'", async () => {
    const user = userEvent.setup();
    render(<ProfileForm user={mockUser} />);

    await user.click(screen.getByRole("button", { name: /edit profile/i }));

    expect(screen.getByLabelText(/first name/i)).not.toBeDisabled();
    expect(screen.getByLabelText(/last name/i)).not.toBeDisabled();
    expect(screen.getByLabelText(/phone number/i)).not.toBeDisabled();
    // Email always remains disabled
    expect(screen.getByLabelText(/email address/i)).toBeDisabled();

    expect(screen.getByText("Editing")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /save changes/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /cancel/i }),
    ).toBeInTheDocument();
  });

  it("resets values and disables inputs when Cancel is clicked", async () => {
    const user = userEvent.setup();
    render(<ProfileForm user={mockUser} />);

    await user.click(screen.getByRole("button", { name: /edit profile/i }));

    const firstNameInput = screen.getByLabelText(/first name/i);
    await user.clear(firstNameInput);
    await user.type(firstNameInput, "ChangedName");

    await user.click(screen.getByRole("button", { name: /cancel/i }));

    expect(screen.getByLabelText(/first name/i)).toHaveValue("Danyal");
    expect(screen.getByLabelText(/first name/i)).toBeDisabled();
    expect(
      screen.getByRole("button", { name: /edit profile/i }),
    ).toBeInTheDocument();
  });

  it("submits updated profile and calls authClient.updateUser successfully", async () => {
    const user = userEvent.setup();
    vi.mocked(authClient.updateUser).mockImplementation(async (options: any) => {
      options?.fetchOptions?.onSuccess?.({} as any);
      return {} as any;
    });

    render(<ProfileForm user={mockUser} />);

    await user.click(screen.getByRole("button", { name: /edit profile/i }));

    const firstNameInput = screen.getByLabelText(/first name/i);
    const lastNameInput = screen.getByLabelText(/last name/i);

    await user.clear(firstNameInput);
    await user.type(firstNameInput, "Zayd");

    await user.clear(lastNameInput);
    await user.type(lastNameInput, "Khan");

    const saveButton = screen.getByRole("button", { name: /save changes/i });
    expect(saveButton).not.toBeDisabled();
    await user.click(saveButton);

    await waitFor(() => {
      expect(authClient.updateUser).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Zayd Khan",
          phone: "+15551234567",
        }),
      );
      expect(toast.success).toHaveBeenCalledWith("Profile updated", {
        description: "Your changes have been saved successfully.",
      });
      expect(mockRefresh).toHaveBeenCalled();
    });
  });

  it("handles single-word names and empty phone values properly", async () => {
    const singleNameUser: User = {
      ...mockUser,
      name: "Solitary",
      phone: null,
    };

    const user = userEvent.setup();
    vi.mocked(authClient.updateUser).mockImplementation(async (options: any) => {
      options?.fetchOptions?.onSuccess?.({} as any);
      return {} as any;
    });

    render(<ProfileForm user={singleNameUser} />);

    expect(screen.getByLabelText(/first name/i)).toHaveValue("Solitary");
    expect(screen.getByLabelText(/last name/i)).toHaveValue("");

    await user.click(screen.getByRole("button", { name: /edit profile/i }));
    await user.type(screen.getByLabelText(/last name/i), "Smith");
    await user.click(screen.getByRole("button", { name: /save changes/i }));

    await waitFor(() => {
      expect(authClient.updateUser).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Solitary Smith",
          phone: "",
        }),
      );
    });
  });

  it("displays error toast if profile update fails", async () => {
    const user = userEvent.setup();
    vi.mocked(authClient.updateUser).mockImplementation(async (options: any) => {
      options?.fetchOptions?.onError?.({
        error: { message: "Server error occurred" },
      } as any);
      return {} as any;
    });

    render(<ProfileForm user={mockUser} />);

    await user.click(screen.getByRole("button", { name: /edit profile/i }));
    const firstNameInput = screen.getByLabelText(/first name/i);
    await user.type(firstNameInput, "Extra");

    await user.click(screen.getByRole("button", { name: /save changes/i }));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith("Server error occurred");
    });
  });
});
