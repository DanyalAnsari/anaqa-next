import { StoreHeader } from "@/components/layout/store-header";
import { StoreFooter } from "@/components/layout/store-footer";
import { ReactNode, Suspense } from "react";
import { FloatingSidebarProvider } from "@/components/ui/floating-sidebar";
import { CartDrawer } from "@/components/shared/cart-drawer";
import { AccountSidebar } from "./_components/account-sidebar";
import { AccountSidebarSkeleton } from "./_components/account-sidebar-skeleton";
import { AccountBreadcrumb } from "./_components/account-breadcrumb";
import { requireUserSession } from "@/lib/auth/server";

export default async function AccountLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await requireUserSession("/auth/sign-in");

  return (
    <>
      <CartDrawer isAuthenticated={!!session.user} />
      <FloatingSidebarProvider>
        <div className="flex flex-col min-h-screen">
          <StoreHeader />
          <main className="flex-1">
            <div className="container-wide pb-20 pt-8 md:pt-12">
              <AccountBreadcrumb />

              <div className="grid grid-cols-1 gap-8 md:grid-cols-4 lg:gap-16">
                {/* Floating Sidebar Slot */}
                <div className="md:col-span-1">
                  <Suspense fallback={<AccountSidebarSkeleton />}>
                    <AccountSidebar />
                  </Suspense>
                </div>

                {/* Content */}
                <div className="md:col-span-3">{children}</div>
              </div>
            </div>
          </main>
          <StoreFooter />
        </div>
      </FloatingSidebarProvider>
    </>
  );
}
