"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, X, Package } from "lucide-react";
import { cn } from "@/lib/utils";
import { ProductCard } from "@/components/shared/product-card";
import { ShopPagination } from "./shop-pagination";
import { MobileFilters } from "./mobile-filters";
import type { SerializedProduct } from "../_lib/data";
import { useShopParams } from "@/hooks/use-shop-params";
import { GsapReveal } from "@/components/ui/gsap-reveal";

type SortOption =
  "newest" | "price-asc" | "price-desc" | "popular" | "rating" | "name";

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "popular", label: "Most Popular" },
  { value: "rating", label: "Highest Rated" },
  { value: "name", label: "Name: A-Z" },
];

interface ShopContentProps {
  products: SerializedProduct[];
  pagination: {
    page: number;
    totalPages: number;
    total: number;
    limit: number;
  };
  categories: { id: string; name: string; slug: string }[];
  sizes: string[];
}

export function ShopContent({
  products,
  pagination,
  categories,
  sizes,
}: ShopContentProps) {
  const { currentParams, updateParams, clearAll, activeFilterCount } =
    useShopParams();

  const [prevSearchParam, setPrevSearchParam] = useState(currentParams.search);
  const [searchInput, setSearchInput] = useState(currentParams.search ?? "");
  const [density, setDensity] = useState<"comfortable" | "compact">("compact");

  // Sync search input when URL changes (e.g. arriving from /search)
  if (prevSearchParam !== currentParams.search) {
    setPrevSearchParam(currentParams.search);
    setSearchInput(currentParams.search || "");
  }

  const handleSearch = (e: React.SubmitEvent) => {
    e.preventDefault();
    updateParams({ search: searchInput.trim() ?? undefined });
  };

  const clearSearch = () => {
    setSearchInput("");
    updateParams({ search: undefined });
  };

  const handleSortChange = (value: SortOption) => {
    updateParams({ sort: value === "newest" ? undefined : value });
  };

  const handlePageChange = (page: number) => {
    updateParams({ page: page > 1 ? String(page) : undefined });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="space-y-6">
      {/* ── Toolbar ── */}
      <div className="flex flex-col gap-3 border-b pb-5 sm:flex-row sm:items-center">
        <form onSubmit={handleSearch} className="relative flex-1">
          <Search className="absolute left-0 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search the collection"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            aria-label="Search products"
            className="h-10 rounded-none border-0 border-b border-transparent bg-transparent pl-7 pr-8 shadow-none focus-visible:border-foreground focus-visible:ring-0"
          />
          {searchInput && (
            <button
              type="button"
              onClick={clearSearch}
              aria-label="Clear search"
              className="absolute right-0 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </form>

        <div className="flex items-center gap-2">
          {/* Mobile Filters */}
          <MobileFilters
            categories={categories}
            sizes={sizes}
            activeFilterCount={activeFilterCount}
          />

          <div
            className="hidden items-center gap-3 px-2 text-[11px] font-medium uppercase tracking-[0.14em] lg:flex"
            role="group"
            aria-label="Grid density"
          >
            {(["comfortable", "compact"] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDensity(d)}
                aria-pressed={density === d}
                className="text-muted-foreground transition-colors hover:text-foreground aria-pressed:text-foreground aria-pressed:underline aria-pressed:underline-offset-4"
              >
                {d === "comfortable" ? "2 up" : "4 up"}
              </button>
            ))}
          </div>

          {/* Sort */}
          <Select
            value={currentParams.sort || "newest"}
            onValueChange={handleSortChange}
          >
            <SelectTrigger className="w-48" aria-label="Sort products">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* ── Results info ── */}
      <div className="flex items-center justify-between">
        <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground tabular-nums">
          {pagination.total} {pagination.total === 1 ? "piece" : "pieces"}
          {currentParams.search && ` for “${currentParams.search}”`}
        </p>
        {activeFilterCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearAll}
            className="text-xs gap-1"
          >
            <X className="h-3 w-3" />
            Clear all filters
          </Button>
        )}
      </div>

      {/* ── Product Grid ── */}
      {products.length === 0 ? (
        <div className="border-y py-24 text-center">
          <Package className="mx-auto mb-6 size-8 text-muted-foreground" strokeWidth={1} />
          <h3 className="mb-2 font-serif text-3xl">Nothing found</h3>
          <p className="mx-auto mb-8 max-w-sm text-sm text-muted-foreground">
            {currentParams.search
              ? `No products match "${currentParams.search}". Try different keywords.`
              : "No products match your filters. Try adjusting or clearing them."}
          </p>
          <Button variant="outline" onClick={clearAll}>
            Clear all filters
          </Button>
        </div>
      ) : (
        <GsapReveal
          stagger={0.05}
          className={cn(
            "grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 md:gap-y-14",
            density === "comfortable"
              ? "lg:grid-cols-2 lg:gap-x-10"
              : "md:grid-cols-3 xl:grid-cols-4",
          )}
        >
          {products.map((p, idx) => (
            <ProductCard key={p.id} product={p} priority={idx < 4} />
          ))}
        </GsapReveal>
      )}

      {/* ── Pagination ── */}
      {pagination.totalPages > 1 && (
        <div className="mt-12 space-y-4">
          <ShopPagination
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={handlePageChange}
          />
          <p className="text-center text-xs text-muted-foreground tabular-nums">
            Showing {(pagination.page - 1) * pagination.limit + 1}–
            {Math.min(pagination.page * pagination.limit, pagination.total)} of{" "}
            {pagination.total} products
          </p>
        </div>
      )}
    </div>
  );
}
