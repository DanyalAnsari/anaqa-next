import { timestamp, uuid } from "drizzle-orm/pg-core";

export const timestamps = {
  createdAt: timestamp("created_at", {
    withTimezone: true,
    mode: "date",
    precision: 3,
  })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", {
    withTimezone: true,
    mode: "date",
    precision: 3,
  })
    .notNull()
    .defaultNow()
    .$onUpdateFn(() => new Date()), // ← $onUpdateFn is the explicit modern alias
};

export const softDelete = {
  deletedAt: timestamp("deleted_at", {
    withTimezone: true,
    mode: "date",
    precision: 3,
  }),
};

export const primaryId = {
  id: uuid("id").primaryKey().defaultRandom(),
};

export const tsOpts = {
  withTimezone: true,
  mode: "date" as const,
  precision: 3,
} as const;
