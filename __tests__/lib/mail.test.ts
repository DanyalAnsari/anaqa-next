import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const { mockSend, mockAfter, afterCallbacks } = vi.hoisted(() => {
  const afterCallbacks: Array<() => unknown> = [];
  const mockSend = vi.fn();
  const mockAfter = vi.fn((fn: () => unknown) => {
    afterCallbacks.push(fn);
  });
  return { mockSend, mockAfter, afterCallbacks };
});

vi.mock("resend", () => ({
  Resend: class {
    emails = {
      send: mockSend,
    };
  },
}));

vi.mock("next/server", () => ({
  after: mockAfter,
}));

vi.mock("@/database", () => ({
  db: {},
}));

vi.mock("better-auth/next-js", () => ({
  nextCookies: vi.fn(() => ({ id: "next-cookies" })),
}));

import { sendVerificationOtp } from "@/lib/mail";
import { auth } from "@/lib/auth";

describe("Issue 20: Mail error logging, awaited sends, and non-blocking password reset", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    afterCallbacks.length = 0;
    vi.stubEnv("RESEND_API_KEY", "re_test_key");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("logs an error when Resend returns { error } in sendMail", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    mockSend.mockResolvedValue({
      data: null,
      error: { message: "Invalid sender domain", name: "validation_error" },
    });

    await sendVerificationOtp("customer@example.com", "123456");

    expect(mockSend).toHaveBeenCalledOnce();
    expect(errorSpy).toHaveBeenCalledWith(
      expect.stringContaining("customer@example.com"),
      expect.objectContaining({ message: "Invalid sender domain" }),
    );
    errorSpy.mockRestore();
  });

  it("does not block sendResetPassword on email delivery (uses after()) to prevent timing leak", async () => {
    let resolveEmail!: () => void;
    mockSend.mockImplementation(
      () =>
        new Promise<{ data: { id: string }; error: null }>((resolve) => {
          resolveEmail = () => resolve({ data: { id: "email-1" }, error: null });
        }),
    );

    const sendResetPassword = auth.options.emailAndPassword?.sendResetPassword;
    expect(sendResetPassword).toBeDefined();

    let returned = false;
    const promise = Promise.resolve(
      sendResetPassword!({
        user: {
          id: "user-1",
          email: "user@example.com",
          name: "Test User",
          emailVerified: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        url: "https://anaqa.com/reset?token=abc",
        token: "abc",
      }),
    ).then(() => {
      returned = true;
    });

    await promise;
    expect(returned).toBe(true);
    expect(mockAfter).toHaveBeenCalledOnce();
    expect(mockSend).not.toHaveBeenCalled();

    const scheduledWork = afterCallbacks[0]!();
    expect(mockSend).toHaveBeenCalledOnce();
    resolveEmail();
    await scheduledWork;
  });

  it("awaits sendVerificationOTP so OTP send is not dropped", async () => {
    let emailFinished = false;
    mockSend.mockImplementation(async () => {
      await Promise.resolve();
      await Promise.resolve();
      emailFinished = true;
      return { data: { id: "otp-1" }, error: null };
    });

    const emailOtpPlugin = auth.options.plugins?.find(
      (p) => p.id === "email-otp",
    );
    const pluginOpts = (
      emailOtpPlugin as {
        options?: {
          sendVerificationOTP?: (data: {
            email: string;
            otp: string;
            type: string;
          }) => Promise<void>;
        };
      }
    )?.options;

    expect(pluginOpts?.sendVerificationOTP).toBeDefined();
    await pluginOpts!.sendVerificationOTP!({
      email: "user@example.com",
      otp: "123456",
      type: "email-verification",
    });

    expect(emailFinished).toBe(true);
  });
});
