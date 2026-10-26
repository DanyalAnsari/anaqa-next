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
import { Search, X, LayoutGrid, LayoutList, Package } from "lucide-react";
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
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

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
      <div className="flex flex-col sm:flex-row gap-4">
        <form onSubmit={handleSearch} className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search products..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            aria-label="Search products"
            className="pl-10 pr-10 bg-background/50"
          />
          {searchInput && (
            <button
              type="button"
              onClick={clearSearch}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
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

          {/* View Toggle */}
          <div className="hidden sm:flex items-center border border-border/80 rounded-full p-0.5 bg-secondary/20">
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                "rounded-full h-8 w-8",
                viewMode === "grid" && "bg-background text-foreground shadow-xs",
              )}
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                "rounded-full h-8 w-8",
                viewMode === "list" && "bg-background text-foreground shadow-xs",
              )}
              onClick={() => setViewMode("list")}
              aria-label="List view"
            >
              <LayoutList className="h-4 w-4" />
            </Button>
          </div>

          {/* Sort */}
          <Select
            value={currentParams.sort || "newest"}
            onValueChange={handleSortChange}
          >
            <SelectTrigger className="w-45 bg-background/50 rounded-full">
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
        <p className="text-sm text-muted-foreground">
          {pagination.total} {pagination.total === 1 ? "product" : "products"}
          {currentParams.search && ` for "${currentParams.search}"`}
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

      {/* ── Search notice ── */}
      {currentParams.search && (
        <div className="p-4 bg-secondary/50 rounded-lg flex items-center justify-between">
          <p className="text-sm">
            Showing results for:{" "}
            <strong>&ldquo;{currentParams.search}&rdquo;</strong>
          </p>
          <Button variant="ghost" size="sm" onClick={clearSearch}>
            Clear search
          </Button>
        </div>
      )}

      {/* ── Product Grid ── */}
      {products.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-secondary flex items-center justify-center">
            <Package className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium mb-2">No products found</h3>
          <p className="text-muted-foreground mb-6">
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
            "grid gap-6",
            viewMode === "list"
              ? "grid-cols-1 sm:grid-cols-2"
              : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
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
          <p className="text-center text-sm text-muted-foreground">
            Showing {(pagination.page - 1) * pagination.limit + 1}–
            {Math.min(pagination.page * pagination.limit, pagination.total)} of{" "}
            {pagination.total} products
          </p>
        </div>
      )}
    </div>
  );
}
