import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { admin, emailOTP } from "better-auth/plugins";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/database";
import { roles } from "@/lib/auth/roles";
import * as schema from "@/database/schemas";
import {
  sendPasswordChangedEmail,
  sendPasswordResetEmail,
  sendVerificationOtp,
} from "./mail";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
  }),
  user: {
    additionalFields: {
      phone: {
        type: "string",
        required: false,
      },
      orderUpdates: { type: "boolean", required: false, defaultValue: true },
    },
  },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    sendResetPassword: async ({ user, url }) => {
      sendPasswordResetEmail({
        user,
        url,
      });
    },
    onPasswordReset: async ({ user }) => {
      sendPasswordChangedEmail(user.email, user.name.split(" ")[0]);
    },
  },
  emailVerification: {
    autoSignInAfterVerification: true,
    sendOnSignIn: true,
  },
  session: {
    cookieCache: {
      enabled: true,
      maxAge: 60 * 60 * 3,
    },
  },
  advanced: {
    database: { generateId: "uuid" },
  },
  plugins: [
    emailOTP({
      overrideDefaultEmailVerification: true,
      async sendVerificationOTP({ email, otp, type }) {
        if (type === "email-verification") {
          sendVerificationOtp(email, otp);
        }
      },
    }),
    admin({ defaultRole: roles.customer, adminRoles: [roles.admin] }),
    nextCookies(),
  ],
  basePath: "/api/auth",
  baseURL: process.env.BETTER_AUTH_URL,
  trustedOrigins: process.env.BETTER_AUTH_URL
    ? [process.env.BETTER_AUTH_URL]
    : [],
});

export type Session = typeof auth.$Infer.Session;
export type User = Session["user"];
