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

import { ShinyText } from "@/components/ui/shiny-text";

export default async function ReviewsPage() {
  const session = await requireUserSession("/auth/sign-in");
  const reviews = await getUserReviews(session.user.id);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="border-b pb-6">
        <h1
          className="text-2xl md:text-3xl font-normal tracking-tight"
          style={{ fontFamily: "var(--font-serif)" }}
        >
          My <ShinyText text="Reviews" shineColor="rgba(212, 175, 55, 0.95)" />
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          View and manage your product reviews and ratings.
        </p>
      </div>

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



