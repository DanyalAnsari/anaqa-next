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

import ShinyText from "@/components/ui/shiny-text";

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
    <section className="bg-secondary/30 py-8 md:py-12 border-b border-border/40">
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

        <div className="max-w-2xl mt-4">
          <h1 className="text-3xl md:text-4xl font-medium mb-2 font-serif">
            <ShinyText
              text={categoryName ?? "All Products"}
              className="font-serif font-medium"
              shineColor="rgba(212, 175, 55, 0.95)"
              speed={3}
            />
          </h1>
          <p className="text-muted-foreground">
            {searchQuery
              ? `Search results for "${searchQuery}"`
              : "Discover our complete collection of premium modest fashion."}
          </p>
        </div>
      </div>
    </section>
  );
}
