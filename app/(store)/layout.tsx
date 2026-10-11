import { Suspense } from "react";
import { StoreHeader } from "@/components/layout/store-header";
import { StoreFooter } from "@/components/layout/store-footer";
import { CartDrawer } from "@/components/shared/cart-drawer";
import { Skeleton } from "@/components/ui/skeleton";
import { getServerSession } from "@/lib/auth/server";

export default function StoreLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <Suspense fallback={null}>
        <CartDrawerContent />
      </Suspense>
      <div className="flex min-h-screen flex-col">
        <Suspense fallback={<StoreHeaderSkeleton />}>
          <StoreHeader />
        </Suspense>
        <main className="flex-1">{children}</main>
        <StoreFooter />
      </div>
    </>
  );
}

async function CartDrawerContent() {
  const session = await getServerSession();
  return <CartDrawer isAuthenticated={!!session?.user} />;
}

function StoreHeaderSkeleton() {
  return (
    <header className="h-16 border-b border-border/40">
      <div className="container-wide flex h-full items-center justify-between">
        <Skeleton className="h-7 w-24" />
        <Skeleton className="hidden h-5 w-80 md:block" />
        <Skeleton className="size-9" />
      </div>
    </header>
  );
}
