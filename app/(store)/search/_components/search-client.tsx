"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, X, ArrowRight, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProductCard } from "@/components/shared/product-card";

interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  comparePrice: number | null;
  averageRating: number;
  reviewCount: number;
  totalStock: number;
  image: {
    filePath: string;
    altText: string;
  };
}

interface Category {
  id: string;
  name: string;
  slug: string;
}

const POPULAR_SEARCHES = [
  "Abaya",
  "Hijab",
  "Maxi dress",
  "Evening wear",
  "Cotton",
  "Silk",
];

interface SearchClientProps {
  initialQuery: string;
  initialResults: Product[];
  categories: Category[];
}

export function SearchClient({
  initialQuery,
  initialResults,
  categories,
}: SearchClientProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState(initialQuery);
  const hasSearched = !!initialQuery;

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const handleQuickSearch = (term: string) => {
    setQuery(term);
    router.push(`/search?q=${encodeURIComponent(term)}`);
  };

  const clearSearch = () => {
    setQuery("");
    router.push("/search");
    inputRef.current?.focus();
  };

  return (
    <div className="min-h-[70vh]">
      <section className="pb-10 pt-14 md:pb-14 md:pt-24">
        <div className="container-wide">
          <div className="max-w-3xl">
            <p className="eyebrow mb-6">Search</p>
            <h1 className="sr-only">Search</h1>

            <form onSubmit={handleSubmit} className="relative">
              <Search className="absolute left-0 top-1/2 size-6 -translate-y-1/2 text-muted-foreground" strokeWidth={1.25} />
              <Input
                ref={inputRef}
                type="search"
                placeholder="Search for products..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="h-16 rounded-none border-0 border-b border-foreground/30 bg-transparent pl-10 pr-10 font-serif text-3xl shadow-none placeholder:font-serif focus-visible:border-foreground focus-visible:ring-0 md:h-20 md:text-5xl"
              />
              {query && (
                <button
                  type="button"
                  onClick={clearSearch}
                  className="absolute right-0 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
            </form>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="pb-20">
        <div className="container-wide">
          {!hasSearched ? (
            <div className="max-w-3xl">
              {/* Popular Searches */}
              <div className="mb-8">
                <h2 className="eyebrow mb-4 flex items-center">
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Popular Searches
                </h2>
                <div className="flex flex-wrap gap-2">
                  {POPULAR_SEARCHES.map((term) => (
                    <Button
                      key={term}
                      variant="secondary"
                      size="sm"
                      
                      onClick={() => handleQuickSearch(term)}
                    >
                      {term}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Browse by Category */}
              {categories.length > 0 && (
                <div className="mt-14 border-t pt-8">
                  <h2 className="eyebrow mb-6">
                    Or browse by category
                  </h2>
                  <div className="grid grid-cols-2 border-l border-t md:grid-cols-3">
                    {categories.map((cat) => (
                      <Link
                        key={cat.id}
                        href={`/shop?category=${cat.slug}`}
                        className="group flex items-center justify-between border-b border-r p-5 transition-colors hover:bg-surface-2"
                      >
                        <span className="font-serif text-lg">
                          {cat.name}
                        </span>
                        <ArrowRight className="size-4 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div>
              {/* Results Header */}
              <div className="mb-6 flex items-center justify-between">
                <p className="text-muted-foreground">
                  {initialResults.length}{" "}
                  {initialResults.length === 1 ? "result" : "results"} for{" "}
                  <strong className="text-foreground">
                    &ldquo;{initialQuery}&rdquo;
                  </strong>
                </p>
                {initialResults.length > 0 && (
                  <Button variant="outline" asChild>
                    <Link
                      href={`/shop?search=${encodeURIComponent(initialQuery)}`}
                    >
                      View in Shop
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                )}
              </div>

              {/* Results Grid */}
              {initialResults.length > 0 ? (
                <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
                  {initialResults.map((p, idx) => (
                    <ProductCard key={p.id} product={p} priority={idx < 4} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-16">
                  <h3 className="mb-2 font-serif text-3xl">Nothing found</h3>
                  <p className="text-muted-foreground mb-6">
                    No products found for &ldquo;{initialQuery}&rdquo;. Try a
                    different search term.
                  </p>

                  <div className="mx-auto mt-8 max-w-lg bg-surface-2 p-6 text-left">
                    <h4 className="eyebrow mb-3">Try</h4>
                    <ul className="list-disc list-inside text-muted-foreground space-y-1 text-sm">
                      <li>Check the spelling of your search term</li>
                      <li>Try using more general keywords</li>
                      <li>Browse our categories instead</li>
                    </ul>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {POPULAR_SEARCHES.slice(0, 4).map((term) => (
                        <Button
                          key={term}
                          variant="outline"
                          size="sm"
                          
                          onClick={() => handleQuickSearch(term)}
                        >
                          Try &ldquo;{term}&rdquo;
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
