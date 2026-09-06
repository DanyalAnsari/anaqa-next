import "server-only";

import { cache } from "react";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { isAdmin } from "@/lib/auth/roles";

export const getServerSession = cache(async () =>
  auth.api.getSession({ headers: await headers() }),
);

export async function requireAdmin() {
  const session = await getServerSession();
  if (!session?.user || !isAdmin(session.user.role))
    throw new Error("Unauthorized");
  return session;
}
