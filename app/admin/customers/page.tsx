import { Card, CardContent } from "@/components/ui/card";
import { requireAdmin } from "@/lib/auth/server";
import { parsePage } from "@/lib/validations/common";
import { getCustomers, getCustomerStats } from "./_lib/queries";
import { CustomersTable } from "./_components/customers-table";
import { StatsCards } from "./_components/stats-cards";

interface PageProps {
  searchParams: Promise<{
    search?: string;
    status?: string;
    role?: string;
    page?: string;
  }>;
}

export default async function CustomersPage({ searchParams }: PageProps) {
  await requireAdmin();
  const params = await searchParams;
  const page = parsePage(params.page);

  const [customersData, stats] = await Promise.all([
    getCustomers({
      search: params.search,
      status: params.status as "all" | "active" | "banned" | undefined,
      role: params.role as "all" | "customer" | "admin" | undefined,
      page,
    }),
    getCustomerStats(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Customers</h1>
        <p className="text-muted-foreground text-sm">
          Manage customer accounts and access.
        </p>
      </div>

      <StatsCards stats={stats} />

      <Card>
        <CardContent className="pt-6">
          <CustomersTable {...customersData} />
        </CardContent>
      </Card>
    </div>
  );
}
