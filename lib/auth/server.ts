import "server-only";

import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { isAdmin } from "@/lib/auth/roles";

export const getServerSession = cache(async () =>
  auth.api.getSession({ headers: await headers() }),
);

export const redirectIfAuthenticated = cache(async (redirectTo = "/") => {
  const session = await getServerSession();
  if (session?.user) {
    redirect(redirectTo);
  }
  return session;
});

export const requireUserSession = cache(
  async (redirectTo = "/auth/sign-in") => {
    const session = await getServerSession();
    if (!session?.user) {
      redirect(redirectTo);
    }
    return session;
  },
);

export async function requireAdmin() {
  const session = await auth.api.getSession({
    headers: await headers(),
    query: {
      disableCookieCache: true,
    },
  });
  if (!session?.user) {
    redirect("/auth/sign-in");
  }
  if (!isAdmin(session.user.role)) {
    redirect("/");
  }
  return session;
}
