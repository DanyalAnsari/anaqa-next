import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { primaryId, tsOpts } from "./_helpers";

export const contactMessage = pgTable("contact_message", {
  ...primaryId,
  name: text("name").notNull(),
  email: text("email").notNull(),
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at", tsOpts).notNull().defaultNow(),
});

export type ContactMessage = typeof contactMessage.$inferSelect;
export type NewContactMessage = typeof contactMessage.$inferInsert;
