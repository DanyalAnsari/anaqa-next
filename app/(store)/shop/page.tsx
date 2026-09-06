import { ShopContent } from "./_components/shop-content";
import { getFilteredProducts, getFilterOptions } from "./_lib/data";
import { parseShopSearchParams, type RawShopSearchParams } from "./_lib/params";

interface ShopPageProps {
  searchParams: Promise<RawShopSearchParams>;
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const filters = parseShopSearchParams(await searchParams);
  const [filterOptions, results] = await Promise.all([
    getFilterOptions(),
    getFilteredProducts(filters),
  ]);

  return (
    <ShopContent
      products={results.products}
      pagination={results.pagination}
      categories={filterOptions.categories}
      sizes={filterOptions.sizes}
    />
  );
}
