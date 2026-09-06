import { redirect } from "next/navigation";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AdminHeader } from "@/components/layout/admin-header";
import AdminSidebar from "./_components/admin-sidebar";
import { getServerSession } from "@/lib/auth/server";
import { isAdmin } from "@/lib/auth/roles";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession();

  if (!session?.user) redirect("/login");
  if (!isAdmin(session.user.role)) redirect("/");

  return (
    <SidebarProvider>
      <AdminSidebar />
      <SidebarInset>
        <AdminHeader user={session.user} />
        <main className="flex-1 overflow-auto bg-secondary/20 p-4 lg:p-6">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
