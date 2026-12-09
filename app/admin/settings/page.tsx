import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Mail, Users, UserCheck } from "lucide-react";
import { parsePage } from "@/lib/validations/common";
import {
  getSubscribers,
  getSubscriberStats,
  type SubscribersFilters,
} from "./_lib/queries";
import { NewsletterForm } from "./_components/newsletter-form";
import { SubscribersTable } from "./_components/subscribers-table";
import { StatCard, StatCardGrid } from "@/components/shared/stat-card";

interface PageProps {
  searchParams: Promise<{ search?: string; status?: string; page?: string }>;
}

export default async function SettingsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const page = parsePage(params.page);
  const status: SubscribersFilters["status"] =
    params.status === "active" || params.status === "unsubscribed"
      ? params.status
      : "all";

  const [subscriberData, stats] = await Promise.all([
    getSubscribers({
      search: params.search,
      status,
      page,
    }),
    getSubscriberStats(),
  ]);

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-3xl">Settings</h1>
        <p className="text-muted-foreground text-sm">
          Manage store configuration and marketing.
        </p>
      </div>

      {/* Newsletter Broadcast */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Newsletter Broadcast</CardTitle>
          <CardDescription>
            Send email to {stats.active} active subscribers.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <NewsletterForm />
        </CardContent>
      </Card>

      <Separator />

      {/* Subscribers */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Newsletter Subscribers</h2>

        <StatCardGrid className="xl:grid-cols-3 mb-6">
          {[
            {
              label: "Total",
              value: stats.total,
              icon: Users,
            },
            {
              label: "Active",
              value: stats.active,
              icon: UserCheck,
            },
            {
              label: "Unsubscribed",
              value: stats.unsubscribed,
              icon: Mail,
            },
          ].map((s) => (
            <StatCard key={s.label} label={s.label} value={s.value} icon={s.icon} />
          ))}
        </StatCardGrid>

        <Card>
          <CardContent className="pt-6">
            <SubscribersTable {...subscriberData} />
          </CardContent>
        </Card>
      </div>

      <Separator />

      {/* General */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">General Settings</CardTitle>
          <CardDescription>Basic store configuration.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <p>
            Store Name: <strong className="text-foreground">Anāqa</strong>
          </p>
          <p>
            Currency: <strong className="text-foreground">SAR</strong>
          </p>
          <p>
            Support Email:{" "}
            <strong className="text-foreground">support@anaqa.com</strong>
          </p>
          <p className="italic pt-4 border-t mt-4">
            More settings coming soon.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
