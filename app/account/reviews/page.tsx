import { requireUserSession } from "@/lib/auth/server";
import { getUserReviews } from "./_lib/queries";
import { ReviewsClient } from "./_components/client-review";
import { ReviewStats } from "./_components/review-stats";
import { ReviewsEmptyState } from "./_components/reviews-empty-state";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Reviews | Anaqa",
  description: "View and manage your product reviews.",
};

import { PageHeader } from "@/components/shared/page-header";

export default async function ReviewsPage() {
  const session = await requireUserSession("/auth/sign-in");
  const reviews = await getUserReviews(session.user.id);

  return (
    <div className="space-y-8">
      <PageHeader title="My Reviews" description="View and manage your product reviews and ratings." />

      {reviews.length === 0 ? (
        <ReviewsEmptyState variant="initial" />
      ) : (
        <div className="space-y-6">
          <ReviewStats reviews={reviews} />
          <ReviewsClient reviews={reviews} />
        </div>
      )}
    </div>
  );
}



