import "server-only";

import { sql } from "drizzle-orm";
import { product } from "../schemas";

export const productSearchSql = (searchQuery: string) => sql`(
  ${product.name} ILIKE ${"%" + searchQuery + "%"} OR
  ${product.description} ILIKE ${"%" + searchQuery + "%"} OR
  ${product.shortDescription} ILIKE ${"%" + searchQuery + "%"}
)`;
