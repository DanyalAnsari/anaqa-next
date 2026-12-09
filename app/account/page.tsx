import Link from "next/link";
import { Suspense } from "react";
import { AlertCircle, ArrowRight, CheckCircle } from "lucide-react";
import { requireUserSession } from "@/lib/auth/server";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { QuickLinks } from "./_components/quick-links";
import { RecentOrders } from "./_components/recent-orders";
import { RecentReviews } from "./_components/recent-reviews";

function Section({
  title,
  href,
  children,
}: {
  title: string;
  href?: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <div className="mb-4 flex items-baseline justify-between border-b pb-3">
        <h2 className="font-serif text-2xl">{title}</h2>
        {href && (
          <Link
            href={href}
            className="group inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground"
          >
            View all
            <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

const ListSkeleton = () => (
  <div className="space-y-3">
    <Skeleton className="h-16 w-full" />
    <Skeleton className="h-16 w-full" />
  </div>
);

export default async function AccountOverviewPage() {
  const session = await requireUserSession("/auth/sign-in");
  const user = session.user;
  const isVerified = user.emailVerified;

  const details = [
    { label: "Email", value: user.email },
    {
      label: "Member since",
      value: user.createdAt
        ? new Date(user.createdAt).toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
          })
        : "—",
    },
    {
      label: "Account type",
      value: <span className="capitalize">{user.role || "Customer"}</span>,
    },
    {
      label: "Phone",
      value: user.phone || (
        <span className="text-muted-foreground">Not set</span>
      ),
    },
  ];

  return (
    <div className="space-y-12">
      <PageHeader
        eyebrow="Account"
        title={`Welcome back, ${user.name ?? "there"}`}
        description="Your orders, saved pieces and account details, in one place."
        actions={
          isVerified ? (
            <Badge variant="success">
              <CheckCircle />
              Verified Account
            </Badge>
          ) : (
            <Badge variant="destructive">
              <AlertCircle />
              Email Not Verified
            </Badge>
          )
        }
      />

      {!isVerified && (
        <Alert variant="destructive" className="border-destructive/40 bg-destructive/5">
          <AlertCircle />
          <AlertTitle>Verify your email</AlertTitle>
          <AlertDescription className="space-y-3">
            <p>Please verify your email address to access all features.</p>
            <Button variant="outline" size="sm" asChild>
              <Link href="/auth/verify-email">Verify Now</Link>
            </Button>
          </AlertDescription>
        </Alert>
      )}

      <QuickLinks />

      <div className="grid gap-12 xl:grid-cols-2">
        <Section title="Recent orders" href="/account/orders">
          <Suspense fallback={<ListSkeleton />}>
            <RecentOrders userId={user.id} />
          </Suspense>
        </Section>
        <Section title="Your reviews" href="/account/reviews">
          <Suspense fallback={<ListSkeleton />}>
            <RecentReviews userId={user.id} />
          </Suspense>
        </Section>
      </div>

      <Section title="Account Information">
        <dl className="grid gap-x-10 sm:grid-cols-2">
          {details.map((d) => (
            <div key={d.label} className="flex justify-between gap-6 border-b py-4">
              <dt className="text-xs uppercase tracking-[0.12em] text-muted-foreground">
                {d.label}
              </dt>
              <dd className="truncate text-right text-sm">{d.value}</dd>
            </div>
          ))}
        </dl>
      </Section>
    </div>
  );
}
