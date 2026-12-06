import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Package,
  Plus,
  Sparkles,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatCard, StatCardGrid } from "@/components/shared/stat-card";
import { parsePage } from "@/lib/validations/common";
import { getProducts, getProductStats } from "./_lib/queries";
import { ProductsTable } from "./_components/products-table";

interface PageProps {
  searchParams: Promise<{
    search?: string;
    status?: string;
    page?: string;
  }>;
}

export default async function ProductsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const page = parsePage(params.page);
  const [data, stats] = await Promise.all([
    getProducts({
      search: params.search,
      status: params.status as "all" | "active" | "inactive" | undefined,
      page,
    }),
    getProductStats(),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Products</h1>
          <p className="text-muted-foreground text-sm">
            Manage your product catalog.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/products/new">
            <Plus data-icon="inline-start" />
            Add Product
          </Link>
        </Button>
      </div>

      <StatCardGrid>
        <StatCard
          label="Total Products"
          value={stats.total}
          icon={Package}
          description="Total products in catalog"
        />
        <StatCard
          label="Active"
          value={stats.active}
          icon={CheckCircle2}
          description="Live on store"
        />
        <StatCard
          label="Low Stock"
          value={stats.lowStock}
          icon={AlertTriangle}
          description="10 or fewer units remaining"
        />
        <StatCard
          label="Featured"
          value={stats.featured}
          icon={Sparkles}
          description="Highlighted on storefront"
        />
      </StatCardGrid>

      <Card>
        <CardContent className="pt-6">
          <ProductsTable {...data} />
        </CardContent>
      </Card>
    </div>
  );
}
