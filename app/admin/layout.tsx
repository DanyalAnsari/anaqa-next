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
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 64)",
          "--header-height": "calc(var(--spacing) * 14)",
        } as React.CSSProperties
      }
    >
      <AdminSidebar variant="inset" />
      <SidebarInset>
        <Suspense fallback={<AdminHeaderSkeleton />}>
          <AsyncAdminHeader />
        </Suspense>
        <div className="flex flex-1 flex-col">
          <main className="flex-1 overflow-auto p-4 lg:p-6">{children}</main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
