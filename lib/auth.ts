import { after } from "next/server";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { admin, emailOTP } from "better-auth/plugins";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/database";
import { eq } from "drizzle-orm";
import { roles } from "@/lib/auth/roles";
import * as schema from "@/database/schemas";
import { recalculateProductRating } from "@/lib/reviews/recalculate";
import { revalidateTag } from "next/cache";
import { revalidateStorefrontCatalog } from "@/lib/cache/revalidate";
import { CACHE_TAGS } from "@/lib/cache/tags";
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
    deleteUser: {
      enabled: true,
    },
    additionalFields: {
      phone: {
        type: "string",
        required: false,
      },
      orderUpdates: { type: "boolean", required: false, defaultValue: true },
      deletedAt: { type: "date", required: false, input: false },
    },
  },
  databaseHooks: {
    user: {
      delete: {
        before: async (user) => {
          // Soft-delete user: anonymize PII and set deletedAt
          await db
            .update(schema.user)
            .set({
              name: "Deleted User",
              email: `deleted_${user.id}@deleted.local`,
              phone: null,
              image: null,
              deletedAt: new Date(),
            })
            .where(eq(schema.user.id, user.id));

          // Cleanup associated personal records
          await db
            .delete(schema.account)
            .where(eq(schema.account.userId, user.id));
          await db
            .delete(schema.address)
            .where(eq(schema.address.userId, user.id));
          await db.delete(schema.cart).where(eq(schema.cart.userId, user.id));
          await db
            .delete(schema.wishlist)
            .where(eq(schema.wishlist.userId, user.id));
          await db
            .delete(schema.waitlist)
            .where(eq(schema.waitlist.userId, user.id));
          const deletedReviews = await db
            .delete(schema.review)
            .where(eq(schema.review.userId, user.id))
            .returning({ productId: schema.review.productId });

          const affectedProductIds = Array.from(
            new Set(deletedReviews.map((r) => r.productId)),
          );
          for (const productId of affectedProductIds) {
            await recalculateProductRating(productId);
            revalidateTag(CACHE_TAGS.productReviews(productId), "max");
          }
          if (affectedProductIds.length > 0) revalidateStorefrontCatalog();

          // Return false to prevent physical DELETE FROM "user" (preserves FK constraints on shopOrder)
          return false;
        },
      },
    },
    session: {
      create: {
        before: async (sessionData) => {
          const [existingUser] = await db
            .select({ deletedAt: schema.user.deletedAt })
            .from(schema.user)
            .where(eq(schema.user.id, sessionData.userId))
            .limit(1);

          if (existingUser?.deletedAt) {
            return false;
          }
        },
      },
    },
  },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    sendResetPassword: async ({ user, url }) => {
      after(async () => {
        await sendPasswordResetEmail({
          user,
          url,
        });
      });
    },
    onPasswordReset: async ({ user }) => {
      await sendPasswordChangedEmail(user.email, user.name.split(" ")[0]);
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
          await sendVerificationOtp(email, otp);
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
