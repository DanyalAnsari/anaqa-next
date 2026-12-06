import { parsePage } from "@/lib/validations/common";
import { getCoupons, type CouponsFilters } from "./_lib/queries";
import { CouponsClient } from "./_components/coupon-client";

interface PageProps {
  searchParams: Promise<{ search?: string; status?: string; page?: string }>;
}

export default async function CouponsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const page = parsePage(params.page);
  const status: CouponsFilters["status"] =
    params.status === "active" ||
    params.status === "inactive" ||
    params.status === "expired"
      ? params.status
      : "all";

  const data = await getCoupons({
    search: params.search,
    status,
    page,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Coupons</h1>
        <p className="text-muted-foreground text-sm">
          Manage discount codes and promotions.
        </p>
      </div>
      <CouponsClient {...data} />
    </div>
  );
}
