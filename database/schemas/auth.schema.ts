import {
  boolean,
  index,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { primaryId, tsOpts } from "./_helpers";

export const user = pgTable("user", {
  ...primaryId,
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  image: text("image"),
  createdAt: timestamp("created_at", tsOpts).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", tsOpts)
    .defaultNow()
    .$onUpdateFn(() => new Date())
    .notNull(),

  // better-auth admin plugin
  role: text("role").default("customer"),
  banned: boolean("banned").default(false),
  banReason: text("ban_reason"),
  banExpires: timestamp("ban_expires", tsOpts),

  // App additional fields
  phone: text("phone"),
  orderUpdates: boolean("order_updates").default(true),
  deletedAt: timestamp("deleted_at", tsOpts),
});

// ── Type helpers ──────────────────────────────────────────────────────────────
export type User = typeof user.$inferSelect;
export type NewUser = typeof user.$inferInsert;

export const session = pgTable(
  "session",
  {
    ...primaryId,
    expiresAt: timestamp("expires_at", tsOpts).notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at", tsOpts).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", tsOpts)
      .$onUpdateFn(() => new Date())
      .notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: uuid("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    impersonatedBy: uuid("impersonated_by"),
  },
  (table) => [index("session_userId_idx").on(table.userId)],
);

export type Session = typeof session.$inferSelect;
export type NewSession = typeof session.$inferInsert;

export const account = pgTable(
  "account",
  {
    ...primaryId,
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: uuid("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at", tsOpts),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at", tsOpts),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at", tsOpts).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", tsOpts)
      .$onUpdateFn(() => new Date())
      .notNull(),
  },
  (t) => [index("account_userId_idx").on(t.userId)],
);

export type Account = typeof account.$inferSelect;
export type NewAccount = typeof account.$inferInsert;

export const verification = pgTable(
  "verification",
  {
    ...primaryId,
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at", tsOpts).notNull(),
    createdAt: timestamp("created_at", tsOpts).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", tsOpts)
      .defaultNow()
      .$onUpdateFn(() => new Date())
      .notNull(),
  },
  (t) => [index("verification_identifier_idx").on(t.identifier)],
);

export type Verification = typeof verification.$inferSelect;
export type NewVerification = typeof verification.$inferInsert;
