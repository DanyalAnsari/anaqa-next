import { requireAdmin } from "@/lib/auth/server";
import { toUserDTO } from "@/lib/auth/dto";
import { AdminHeader } from "@/components/layout/admin-header";

export async function AsyncAdminHeader() {
  const session = await requireAdmin();
  return <AdminHeader user={toUserDTO(session.user)} />;
}

