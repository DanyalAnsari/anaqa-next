import { SearchClient } from "./_components/search-client";
import { searchParamsSchema } from "./_lib/validations";
import { getSearchCategories, searchStoreProducts } from "./_lib/queries";

interface SearchPageProps {
  searchParams: Promise<{ q?: string }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const rawParams = await searchParams;
  const parsed = searchParamsSchema.safeParse(rawParams);
  const query = parsed.success ? parsed.data.q : "";

  const [categories, results] = await Promise.all([
    getSearchCategories(8),
    query ? searchStoreProducts(query, 20) : Promise.resolve([]),
  ]);

  return (
    <SearchClient
      initialQuery={query}
      initialResults={results}
      categories={categories}
    />
  );
}
