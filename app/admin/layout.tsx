import { Suspense } from "react";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import AdminSidebar from "./_components/admin-sidebar";
import { AsyncAdminHeader } from "./_components/async-admin-header";
import { AdminHeaderSkeleton } from "./_components/admin-header-skeleton";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <AdminSidebar />
      <SidebarInset>
        <Suspense fallback={<AdminHeaderSkeleton />}>
          <AsyncAdminHeader />
        </Suspense>
        <main className="flex-1 overflow-auto bg-secondary/20 p-4 lg:p-6">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}

