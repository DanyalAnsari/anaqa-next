import { requireAdmin } from "@/lib/auth/server";
import { AdminHeader } from "@/components/layout/admin-header";

export async function AsyncAdminHeader() {
  const session = await requireAdmin();
  return <AdminHeader user={session.user} />;
}
