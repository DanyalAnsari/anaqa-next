import { MessageSquare, Clock, CheckCircle2 } from "lucide-react";
import { parsePage } from "@/lib/validations/common";
import { getReviews, getReviewStats, type ReviewsFilters } from "./_lib/queries";
import { ReviewsTable } from "./_components/reviews-table";
import { StatCard, StatCardGrid } from "@/components/shared/stat-card";

interface PageProps {
  searchParams: Promise<{ status?: string; page?: string }>;
}

export default async function ReviewsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const page = parsePage(params.page);
  const status: ReviewsFilters["status"] =
    params.status === "pending" || params.status === "approved"
      ? params.status
      : "all";

  const [data, stats] = await Promise.all([
    getReviews({ status, page }),
    getReviewStats(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl">Reviews</h1>
        <p className="text-muted-foreground text-sm">
          Moderate customer reviews.
        </p>
      </div>

      <StatCardGrid className="xl:grid-cols-3">
        {[
          {
            label: "Total",
            value: stats.total,
            icon: MessageSquare,
          },
          {
            label: "Pending",
            value: stats.pending,
            icon: Clock,
          },
          {
            label: "Approved",
            value: stats.approved,
            icon: CheckCircle2,
          },
        ].map((s) => (
          <StatCard key={s.label} label={s.label} value={s.value} icon={s.icon} />
        ))}
      </StatCardGrid>

      <ReviewsTable {...data} />
    </div>
  );
}
