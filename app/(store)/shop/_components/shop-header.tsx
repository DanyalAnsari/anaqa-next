"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";


interface Category {
  id: string;
  name: string;
  slug: string;
}

export function ShopHeader({ categories }: { categories: Category[] }) {
  const searchParams = useSearchParams();
  const categorySlug = searchParams.get("category");
  const searchQuery = searchParams.get("search");

  const categoryName = categories.find((c) => c.slug === categorySlug)?.name;

  return (
    <section className="pt-10 pb-8 md:pt-14 md:pb-10">
      <div className="container-wide">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/">Home</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              {categoryName ? (
                <BreadcrumbLink asChild>
                  <Link href="/shop">Shop</Link>
                </BreadcrumbLink>
              ) : (
                <BreadcrumbPage>Shop</BreadcrumbPage>
              )}
            </BreadcrumbItem>
            {categoryName && (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>{categoryName}</BreadcrumbPage>
                </BreadcrumbItem>
              </>
            )}
          </BreadcrumbList>
        </Breadcrumb>

        <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <h1 className="display-lg">{categoryName ?? "The collection"}</h1>
          <p className="max-w-sm text-sm text-muted-foreground md:text-right">
            {searchQuery
              ? `Results for “${searchQuery}”`
              : "Modest pieces in natural fabrics, cut for movement and made to last."}
          </p>
        </div>
      </div>
    </section>
  );
}
