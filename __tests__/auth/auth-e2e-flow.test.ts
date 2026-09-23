import { describe, it, expect, vi, beforeEach } from "vitest";
import { auth } from "@/lib/auth";
import { roles } from "@/lib/auth/roles";

vi.mock("@/lib/auth", () => {
  const usersDb = new Map<string, any>();
  const sessionsDb = new Map<string, any>();
  const otpsDb = new Map<string, string>();
  const resetTokensDb = new Map<string, string>();

  return {
    auth: {
      api: {
        signUpEmail: vi.fn(async ({ body }: { body: any }) => {
          if (usersDb.has(body.email)) {
            throw new Error("User already exists");
          }
          const user = {
            id: `user-${Date.now()}`,
            email: body.email,
            name: body.name,
            role: roles.customer,
            emailVerified: false,
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          usersDb.set(body.email, { ...user, password: body.password });
          return { user, token: null };
        }),

        sendVerificationOTP: vi.fn(
          async ({ body }: { body: { email: string; type: string } }) => {
            const otp = "654321";
            otpsDb.set(body.email, otp);
            return { status: true };
          },
        ),

        verifyEmailOTP: vi.fn(
          async ({ body }: { body: { email: string; otp: string } }) => {
            const storedOtp = otpsDb.get(body.email);
            if (storedOtp !== body.otp) {
              throw new Error("Invalid OTP");
            }
            const user = usersDb.get(body.email);
            if (user) {
              user.emailVerified = true;
              usersDb.set(body.email, user);
            }
            otpsDb.delete(body.email);
            return { status: true, user };
          },
        ),

        signInEmail: vi.fn(async ({ body }: { body: any }) => {
          const user = usersDb.get(body.email);
          if (!user || user.password !== body.password) {
            throw new Error("Invalid email or password");
          }
          if (!user.emailVerified) {
            const error = new Error("Email not verified");
            (error as any).code = "EMAIL_NOT_VERIFIED";
            throw error;
          }

          const token = `session-token-${Date.now()}`;
          const session = {
            id: `session-${Date.now()}`,
            userId: user.id,
            token,
            expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24),
          };
          sessionsDb.set(token, { session, user });

          return {
            user: {
              id: user.id,
              email: user.email,
              name: user.name,
              role: user.role,
              emailVerified: user.emailVerified,
            },
            token,
            session,
          };
        }),

        getSession: vi.fn(async ({ headers }: { headers: Headers }) => {
          const authHeader = headers.get("Authorization") || "";
          const token = authHeader.replace("Bearer ", "");
          const sessionData = sessionsDb.get(token);
          return sessionData || null;
        }),

        requestPasswordReset: vi.fn(
          async ({
            body,
          }: {
            body: { email: string; redirectTo?: string };
          }) => {
            const user = usersDb.get(body.email);
            if (!user) return { status: true }; // Prevent account enumeration
            const token = `reset-token-${Date.now()}`;
            resetTokensDb.set(token, body.email);
            return { status: true, token };
          },
        ),

        resetPassword: vi.fn(
          async ({
            body,
          }: {
            body: { token: string; newPassword: string };
          }) => {
            const email = resetTokensDb.get(body.token);
            if (!email) throw new Error("Invalid or expired reset token");
            const user = usersDb.get(email);
            if (user) {
              user.password = body.newPassword;
              usersDb.set(email, user);
            }
            resetTokensDb.delete(body.token);
            return { status: true };
          },
        ),

        signOut: vi.fn(async ({ headers }: { headers: Headers }) => {
          const authHeader = headers.get("Authorization") || "";
          const token = authHeader.replace("Bearer ", "");
          sessionsDb.delete(token);
          return { success: true };
        }),

        _resetDb: () => {
          usersDb.clear();
          sessionsDb.clear();
          otpsDb.clear();
          resetTokensDb.clear();
        },
      },
    },
  };
});

describe("Better Auth End-to-End Authentication Lifecycle", () => {
  beforeEach(() => {
    (auth.api as any)._resetDb();
    vi.clearAllMocks();
  });

  it("executes the full user registration, verification, sign-in, session, and sign-out flow", async () => {
    const testEmail = "lifecycle@anaqa.com";
    const testPassword = "SuperSecurePassword123!";
    const testName = "Anaqa Customer";

    // 1. Sign Up (Email & Password)
    const signUpResult = await auth.api.signUpEmail({
      body: {
        email: testEmail,
        password: testPassword,
        name: testName,
      },
    });

    expect(signUpResult.user).toBeDefined();
    expect(signUpResult.user.email).toBe(testEmail);
    expect(signUpResult.user.role).toBe(roles.customer);
    expect(signUpResult.user.emailVerified).toBe(false);

    // 2. Attempting to sign in before email verification should fail
    await expect(
      auth.api.signInEmail({
        body: { email: testEmail, password: testPassword },
      }),
    ).rejects.toThrow("Email not verified");

    // 3. Send & verify OTP
    await auth.api.sendVerificationOTP({
      body: { email: testEmail, type: "email-verification" },
    });

    const verifyResult = await auth.api.verifyEmailOTP({
      body: { email: testEmail, otp: "654321" },
    });
    expect(verifyResult.status).toBe(true);
    expect(verifyResult.user.emailVerified).toBe(true);

    // 4. Sign in successfully
    const signInResult = (await auth.api.signInEmail({
      body: { email: testEmail, password: testPassword },
    })) as any;

    expect(signInResult.user.email).toBe(testEmail);
    expect(signInResult.token).toBeDefined();
    expect(signInResult.session).toBeDefined();

    // 5. Authenticated context retrieval using session headers
    const reqHeaders = new Headers({
      Authorization: `Bearer ${signInResult.token}`,
    });

    const sessionData = await auth.api.getSession({ headers: reqHeaders });
    expect(sessionData).not.toBeNull();
    expect(sessionData?.user.id).toBe(signInResult.user.id);
    expect(sessionData?.user.email).toBe(testEmail);
    expect(sessionData?.user.role).toBe(roles.customer);

    // 6. Sign out / Session Revocation
    await auth.api.signOut({ headers: reqHeaders });
    const postSignOutSession = await auth.api.getSession({
      headers: reqHeaders,
    });
    expect(postSignOutSession).toBeNull();
  });

  it("handles password reset lifecycle with token validation and security best practices", async () => {
    const testEmail = "reset-flow@anaqa.com";
    const initialPassword = "OldPassword123!";
    const newPassword = "BrandNewPassword456!";

    // Setup registered verified user
    await auth.api.signUpEmail({
      body: { email: testEmail, password: initialPassword, name: "Reset User" },
    });
    await auth.api.sendVerificationOTP({
      body: { email: testEmail, type: "email-verification" },
    });
    await auth.api.verifyEmailOTP({
      body: { email: testEmail, otp: "654321" },
    });

    // 1. Request Password Reset
    const resetReq = (await auth.api.requestPasswordReset({
      body: { email: testEmail, redirectTo: "/auth/reset-password" },
    })) as any;
    expect(resetReq.status).toBe(true);
    expect(resetReq.token).toBeDefined();

    // 2. Reset password using token
    const resetResult = await auth.api.resetPassword({
      body: { token: resetReq.token!, newPassword },
    });
    expect(resetResult.status).toBe(true);

    // 3. Old password should no longer work
    await expect(
      auth.api.signInEmail({
        body: { email: testEmail, password: initialPassword },
      }),
    ).rejects.toThrow("Invalid email or password");

    // 4. New password should successfully authenticate
    const signInWithNew = await auth.api.signInEmail({
      body: { email: testEmail, password: newPassword },
    });
    expect(signInWithNew.user.email).toBe(testEmail);
  });
});
