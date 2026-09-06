"use client";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useShopParams } from "@/hooks/use-shop-params";
import { PRICE_MAX, GENDERS } from "@/constants";

export interface Category {
  id: string;
  name: string;
  slug: string;
}

interface ProductFiltersProps {
  categories: Category[];
  sizes: string[];
  className?: string;
}

export function ProductFilters({
  categories,
  sizes,
  className,
}: ProductFiltersProps) {
  const {
    currentParams,
    updateParams,
    clearAll,
    activeFilterCount,
    hasActiveFilters,
    priceRange,
    setPriceRange,
    handlePriceCommit,
    selectedSizes,
    toggleSize,
  } = useShopParams();

  return (
    <div className={cn("space-y-6 pl-4", className)}>
      {/* ── Active Filter Badges ── */}
      {hasActiveFilters && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">
              Active ({activeFilterCount})
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={clearAll}
              className="h-auto p-0 text-xs text-muted-foreground hover:text-foreground"
            >
              Clear All
            </Button>
          </div>

          <div className="flex flex-wrap gap-2">
            <FilterBadge
              value={
                categories.find((c) => c.slug === currentParams.category)?.name
              }
              onRemove={() => updateParams({ category: undefined })}
            />
            <FilterBadge
              value={currentParams.gender}
              className="capitalize"
              onRemove={() => updateParams({ gender: undefined })}
            />
            {(currentParams.minPrice || currentParams.maxPrice) && (
              <FilterBadge
                value={`${currentParams.minPrice ?? 0}–${currentParams.maxPrice ?? "500+"} SAR`}
                onRemove={() =>
                  updateParams({ minPrice: undefined, maxPrice: undefined })
                }
              />
            )}
            {selectedSizes.map((size) => (
              <FilterBadge
                key={size}
                value={size}
                onRemove={() => toggleSize(size)}
              />
            ))}
            <FilterBadge
              value={currentParams.inStock ? "In Stock" : undefined}
              onRemove={() => updateParams({ inStock: undefined })}
            />
            <FilterBadge
              value={currentParams.onSale ? "On Sale" : undefined}
              onRemove={() => updateParams({ onSale: undefined })}
            />
          </div>
          <Separator />
        </div>
      )}

      {/* ── Accordion Filters ── */}
      <Accordion
        type="multiple"
        defaultValue={["category", "gender", "price", "sizes", "availability"]}
      >
        {/* Category */}
        <AccordionItem value="category">
          <AccordionTrigger className="text-sm font-medium">
            Category
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-3 pt-1">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() =>
                    updateParams({
                      category:
                        currentParams.category === cat.slug
                          ? undefined
                          : cat.slug,
                    })
                  }
                  className={cn(
                    "block text-sm transition-colors",
                    currentParams.category === cat.slug
                      ? "font-medium text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Gender */}
        <AccordionItem value="gender">
          <AccordionTrigger className="text-sm font-medium">
            Gender
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-3 pt-1">
              {GENDERS.map((g) => (
                <button
                  key={g}
                  onClick={() =>
                    updateParams({
                      gender: currentParams.gender === g ? undefined : g,
                    })
                  }
                  className={cn(
                    "block text-sm capitalize transition-colors",
                    currentParams.gender === g
                      ? "font-medium text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {g}
                </button>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Price Range */}
        <AccordionItem value="price">
          <AccordionTrigger className="text-sm font-medium">
            Price Range
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-4 pt-1">
              <Slider
                value={priceRange}
                min={0}
                max={PRICE_MAX}
                step={10}
                onValueChange={(v) => setPriceRange([v[0], v[1]])}
                onValueCommit={handlePriceCommit}
              />
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>{priceRange[0]} SAR</span>
                <span>
                  {priceRange[1]}
                  {priceRange[1] >= PRICE_MAX ? "+" : ""} SAR
                </span>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Sizes */}
        <AccordionItem value="sizes">
          <AccordionTrigger className="text-sm font-medium">
            Sizes
          </AccordionTrigger>
          <AccordionContent>
            <div className="flex flex-wrap gap-2 pt-1">
              {sizes.map((size) => (
                <button
                  key={size}
                  onClick={() => toggleSize(size)}
                  className={cn(
                    "rounded-md border px-3 py-1.5 text-sm transition-colors",
                    selectedSizes.includes(size)
                      ? "border-foreground bg-foreground text-background"
                      : "border-border hover:border-foreground",
                  )}
                >
                  {size}
                </button>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Availability */}
        <AccordionItem value="availability">
          <AccordionTrigger className="text-sm font-medium">
            Availability
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-3 pt-1">
              {(
                [
                  { id: "inStock", label: "In Stock Only" },
                  { id: "onSale", label: "On Sale" },
                ] as const
              ).map(({ id, label }) => (
                <div key={id} className="flex items-center space-x-2">
                  <Checkbox
                    id={id}
                    checked={currentParams[id] === "true"}
                    onCheckedChange={(checked) =>
                      updateParams({ [id]: checked ? "true" : undefined })
                    }
                  />
                  <Label htmlFor={id} className="cursor-pointer text-sm">
                    {label}
                  </Label>
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

function FilterBadge({
  value,
  onRemove,
  className,
}: {
  value: string | undefined;
  onRemove: () => void;
  className?: string;
}) {
  if (!value) return null;

  return (
    <Badge variant="secondary" className={cn("gap-1 text-xs", className)}>
      {value}
      <button onClick={onRemove} aria-label={`Remove ${value} filter`}>
        <X className="h-3 w-3" />
      </button>
    </Badge>
  );
}
