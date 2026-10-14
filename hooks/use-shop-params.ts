"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { FILTER_KEYS, PRICE_MAX, PRICE_MIN } from "@/constants";

export type FilterKey = (typeof FILTER_KEYS)[number];
export type ShopParams = Record<string, string | undefined>;
export type ParamUpdates = Record<string, string | number | undefined | null>;

export function useShopParams() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentParams = useMemo<ShopParams>(() => {
    const params: ShopParams = {};
    searchParams.forEach((value, key) => {
      params[key] = value;
    });
    return params;
  }, [searchParams]);

  const selectedSizes = useMemo(
    () => currentParams.sizes?.split(",").filter(Boolean) ?? [],
    [currentParams.sizes],
  );

  const minPrice = Number(currentParams.minPrice) || PRICE_MIN;
  const maxPrice = Number(currentParams.maxPrice) || PRICE_MAX;

  const [prevMinPrice, setPrevMinPrice] = useState(minPrice);
  const [prevMaxPrice, setPrevMaxPrice] = useState(maxPrice);
  const [priceRange, setPriceRange] = useState<[number, number]>([
    minPrice,
    maxPrice,
  ]);

  if (minPrice !== prevMinPrice || maxPrice !== prevMaxPrice) {
    setPrevMinPrice(minPrice);
    setPrevMaxPrice(maxPrice);
    setPriceRange([minPrice, maxPrice]);
  }

  const activeFilterCount = useMemo(() => {
    const basic = FILTER_KEYS.filter((key) => !!currentParams[key]).length;
    const price = currentParams.minPrice || currentParams.maxPrice ? 1 : 0;
    return basic + price;
  }, [currentParams]);

  const updateParams = useCallback(
    (updates: ParamUpdates) => {
      const params = new URLSearchParams(searchParams.toString());

      params.delete("page");

      Object.entries(updates).forEach(([key, value]) => {
        if (!value) {
          params.delete(key);
        } else {
          params.set(key, value.toString());
        }
      });

      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [router, pathname, searchParams],
  );

  const clearAll = useCallback(() => {
    router.replace(pathname, { scroll: false });
  }, [router, pathname]);

  const handlePriceCommit = useCallback(
    (value: number[]) => {
      updateParams({
        minPrice: value[0] > PRICE_MIN ? value[0] : undefined,
        maxPrice: value[1] < PRICE_MAX ? value[1] : undefined,
      });
    },
    [updateParams],
  );

  const toggleSize = useCallback(
    (size: string) => {
      const next = selectedSizes.includes(size)
        ? selectedSizes.filter((s) => s !== size)
        : [...selectedSizes, size];

      updateParams({ sizes: next.length > 0 ? next.join(",") : undefined });
    },
    [selectedSizes, updateParams],
  );

  return {
    currentParams,
    updateParams,
    clearAll,
    activeFilterCount,
    hasActiveFilters: activeFilterCount > 0,
    priceRange,
    setPriceRange,
    handlePriceCommit,
    selectedSizes,
    toggleSize,
  };
}
