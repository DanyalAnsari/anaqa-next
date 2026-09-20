import { requireUserSession } from "@/lib/auth/server";
import { toUserDTO } from "@/lib/auth/dto";
import AccountSidebar from "./account-sidebar";

export async function AsyncAccountSidebar() {
  const session = await requireUserSession("/auth/sign-in");
  return <AccountSidebar user={toUserDTO(session.user)} />;
}

