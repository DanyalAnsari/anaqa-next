import { requireUserSession } from "@/lib/auth/server";
import AccountSidebar from "./account-sidebar";

export async function AsyncAccountSidebar() {
  const session = await requireUserSession("/auth/sign-in");
  return <AccountSidebar user={session.user} />;
}
