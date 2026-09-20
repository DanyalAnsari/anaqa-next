import { StoreHeader } from "@/components/layout/store-header";
import { StoreFooter } from "@/components/layout/store-footer";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import Link from "next/link";
import { ReactNode, Suspense } from "react";
import { FloatingSidebarProvider } from "@/components/ui/floating-sidebar";
import { CartDrawer } from "@/components/shared/cart-drawer";
import { AsyncAccountSidebar } from "./_components/async-account-sidebar";
import { AccountSidebarSkeleton } from "./_components/account-sidebar-skeleton";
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
          <main className="flex-1 bg-secondary/20">
            <div className="container-wide py-8 md:py-12">
              {/* Breadcrumb */}
              <Breadcrumb className="mb-6">
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink asChild>
                      <Link
                        href="/"
                        className="hover:text-foreground transition-colors"
                      >
                        Home
                      </Link>
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage className="text-foreground">
                      Account
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-12">
                {/* Floating Sidebar Slot */}
                <div className="md:col-span-1">
                  <Suspense fallback={<AccountSidebarSkeleton />}>
                    <AsyncAccountSidebar />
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
