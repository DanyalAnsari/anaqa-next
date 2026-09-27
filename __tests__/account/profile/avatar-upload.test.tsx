import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AvatarUpload } from "@/app/account/profile/_components/avatar-upload";
import { uploadAvatar, deleteAvatar } from "@/app/account/profile/_lib/actions";
import { toast } from "sonner";
import type { User } from "@/lib/auth";

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock("@/app/account/profile/_lib/actions", () => ({
  uploadAvatar: vi.fn(),
  deleteAvatar: vi.fn(),
}));

describe("AvatarUpload Component", () => {
  const mockUser: User = {
    id: "user-123",
    name: "John Doe",
    email: "john@example.com",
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
    globalThis.URL.createObjectURL = vi.fn(() => "blob:http://localhost/mock-blob-url");
    globalThis.URL.revokeObjectURL = vi.fn();
  });

  it("renders user initials when no avatar image exists", () => {
    render(<AvatarUpload user={mockUser} />);

    expect(screen.getByText("JD")).toBeInTheDocument();
    expect(screen.getByText("John Doe")).toBeInTheDocument();
    expect(screen.getByText("john@example.com")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /remove avatar/i })).not.toBeInTheDocument();
  });

  it("renders 'Remove Avatar' button when avatar image is present", () => {
    const userWithAvatar: User = {
      ...mockUser,
      image: "/avatars/avatar.jpg",
    };

    render(<AvatarUpload user={userWithAvatar} />);

    expect(
      screen.getByRole("button", { name: /remove avatar/i }),
    ).toBeInTheDocument();
  });

  it("shows error toast when selecting an invalid file format", async () => {
    render(<AvatarUpload user={mockUser} />);

    const input = screen.getByLabelText(/select avatar image/i) as HTMLInputElement;
    const invalidFile = new File(["dummy text"], "doc.txt", { type: "text/plain" });

    fireEvent.change(input, { target: { files: [invalidFile] } });

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        "Invalid File",
        expect.objectContaining({
          description: expect.stringContaining("Invalid file type"),
        }),
      );
    });
  });

  it("opens preview dialog and executes upload on valid image selection", async () => {
    const user = userEvent.setup();
    vi.mocked(uploadAvatar).mockResolvedValue({ success: true });

    render(<AvatarUpload user={mockUser} />);

    const input = screen.getByLabelText(/select avatar image/i) as HTMLInputElement;
    const validFile = new File(["fake image content"], "photo.png", {
      type: "image/png",
    });

    fireEvent.change(input, { target: { files: [validFile] } });

    await waitFor(() => {
      expect(screen.getByText("Update Profile Picture")).toBeInTheDocument();
      expect(screen.getByText("photo.png")).toBeInTheDocument();
    });

    const uploadBtn = screen.getByRole("button", { name: /^upload$/i });
    await user.click(uploadBtn);

    await waitFor(() => {
      expect(uploadAvatar).toHaveBeenCalledWith(expect.any(FormData));
      expect(toast.success).toHaveBeenCalledWith("Avatar updated", {
        description: "Your profile picture has been updated successfully.",
      });
      expect(screen.queryByText("Update Profile Picture")).not.toBeInTheDocument();
    });
  });

  it("handles upload failure by showing error toast", async () => {
    const user = userEvent.setup();
    vi.mocked(uploadAvatar).mockResolvedValue({
      success: false,
      error: "Storage full",
    });

    render(<AvatarUpload user={mockUser} />);

    const input = screen.getByLabelText(/select avatar image/i) as HTMLInputElement;
    const validFile = new File(["fake"], "photo.jpg", { type: "image/jpeg" });

    fireEvent.change(input, { target: { files: [validFile] } });

    await waitFor(() => {
      expect(screen.getByText("Update Profile Picture")).toBeInTheDocument();
    });

    const uploadBtn = screen.getByRole("button", { name: /^upload$/i });
    await user.click(uploadBtn);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith("Upload failed", {
        description: "Storage full",
      });
    });
  });

  it("opens delete confirmation dialog and calls deleteAvatar", async () => {
    const user = userEvent.setup();
    vi.mocked(deleteAvatar).mockResolvedValue({ success: true });

    const userWithAvatar: User = {
      ...mockUser,
      image: "/avatars/avatar.jpg",
    };

    render(<AvatarUpload user={userWithAvatar} />);

    const removeBtn = screen.getByRole("button", { name: /remove avatar/i });
    await user.click(removeBtn);

    expect(screen.getByText("Remove Profile Picture")).toBeInTheDocument();

    const confirmRemoveBtn = screen.getByRole("button", { name: /^remove$/i });
    await user.click(confirmRemoveBtn);

    await waitFor(() => {
      expect(deleteAvatar).toHaveBeenCalled();
      expect(toast.success).toHaveBeenCalledWith("Avatar removed", {
        description: "Your profile picture has been removed.",
      });
    });
  });
});
