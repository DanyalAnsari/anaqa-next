// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DangerZone } from "@/app/account/profile/_components/danger-zone";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

const mockPush = vi.fn();
const mockRefresh = vi.fn();

vi.mock("@/lib/auth-client", () => ({
  authClient: {
    deleteUser: vi.fn(),
    signOut: vi.fn().mockResolvedValue({}),
  },
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    refresh: mockRefresh,
  }),
}));

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe("Issue 16: DangerZone requires fresh sign-in on SESSION_EXPIRED", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("signs out and redirects to sign-in when deleteUser returns SESSION_EXPIRED", async () => {
    const user = userEvent.setup();

    vi.mocked(authClient.deleteUser).mockImplementation(async (opts) => {
      await opts?.fetchOptions?.onError?.({
        error: {
          name: "BetterFetchError",
          code: "SESSION_EXPIRED",
          message: "Session expired. Re-authenticate to perform this action.",
          status: 400,
          statusText: "BAD_REQUEST",
          error: {
            code: "SESSION_EXPIRED",
            message: "Session expired. Re-authenticate to perform this action.",
          },
        },
        response: new Response(null, { status: 400 }),
        request: new Request("http://localhost/api/auth/delete-user"),
      });
      return { data: null, error: null };
    });

    render(<DangerZone />);

    await user.click(screen.getByRole("button", { name: /delete account/i }));
    await user.type(screen.getByPlaceholderText("DELETE"), "DELETE");
    await user.click(screen.getByRole("button", { name: /^delete account$/i }));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalled();
      expect(authClient.signOut).toHaveBeenCalledTimes(1);
      expect(mockPush).toHaveBeenCalledWith(
        "/auth/sign-in?callbackUrl=/account/profile",
      );
      expect(mockRefresh).toHaveBeenCalled();
    });
  });
});
