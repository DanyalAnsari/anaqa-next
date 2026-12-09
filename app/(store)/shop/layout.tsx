import { ReactNode, Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { getFilterOptions } from "./_lib/data";
import { ShopHeader } from "./_components/shop-header";
import { ProductFilters } from "./_components/product-filters";

interface ShopLayoutProps {
  children: ReactNode;
}

function HeaderFallback() {
  return (
    <section className="container-wide pt-10 pb-8 md:pt-14">
        <Skeleton className="mb-6 h-3 w-32" />
        <Skeleton className="h-14 w-80" />
    </section>
  );
}

function SidebarFallback() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-6 w-20" />
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-10 w-full" />
        </div>
      ))}
    </div>
  );
}

export default function ShopLayout({ children }: ShopLayoutProps) {
  return (
    <div>
      {/* Hero */}
      <Suspense fallback={<HeaderFallback />}>
        <ShopHeaderContent />
      </Suspense>

      {/* Main */}
      <section className="pb-20 pt-2">
        <div className="container-wide">
          <div className="flex flex-col gap-10 lg:flex-row lg:gap-14">
            {/* Sidebar */}
            <aside className="hidden w-56 shrink-0 lg:block" aria-label="Filters">
              <div className="sticky top-32">
                <h2 className="eyebrow mb-2 flex h-10 items-center">Refine</h2>
                <Suspense fallback={<SidebarFallback />}>
                  <FilterSidebarContent />
                </Suspense>
              </div>
            </aside>

            {/* Products area */}
            <div className="flex-1 min-w-0">{children}</div>
          </div>
        </div>
      </section>
    </div>
  );
}

async function ShopHeaderContent() {
  const { categories } = await getFilterOptions();
  return <ShopHeader categories={categories} />;
}

async function FilterSidebarContent() {
  const { categories, sizes } = await getFilterOptions();
  return <ProductFilters categories={categories} sizes={sizes} />;
}
