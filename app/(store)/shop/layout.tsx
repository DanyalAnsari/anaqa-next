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
    <section className="bg-secondary/30 py-8 md:py-12">
      <div className="container-wide">
        <Skeleton className="h-4 w-48 mb-4" />
        <Skeleton className="h-10 w-64 mb-2" />
        <Skeleton className="h-5 w-96" />
      </div>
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
    <div className="animate-in fade-in duration-500">
      {/* Hero */}
      <Suspense fallback={<HeaderFallback />}>
        <ShopHeaderContent />
      </Suspense>

      {/* Main */}
      <section className="py-8 md:py-12">
        <div className="container-wide">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar */}
            <aside className="hidden lg:block w-64 shrink-0">
              <div className="sticky top-24">
                <h2 className="text-lg font-medium mb-4">Filters</h2>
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
