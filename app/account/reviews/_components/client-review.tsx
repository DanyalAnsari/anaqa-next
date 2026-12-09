"use client";

import { useState, useMemo } from "react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Star, X } from "lucide-react";
import { ReviewCard } from "./review-card";
import { ReviewsEmptyState } from "./reviews-empty-state";
import type { UserReviewDTO } from "../_lib/dto";

interface ReviewsClientProps {
  reviews: UserReviewDTO[];
}

type RatingFilter = "all" | "5" | "4" | "3" | "2" | "1";
type StatusFilter = "all" | "approved" | "pending";

export function ReviewsClient({ reviews }: ReviewsClientProps) {
  const [ratingFilter, setRatingFilter] = useState<RatingFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const filteredReviews = useMemo(() => {
    return reviews.filter((r) => {
      const matchesRating =
        ratingFilter === "all" || r.rating === Number(ratingFilter);
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "approved" && r.isApproved) ||
        (statusFilter === "pending" && !r.isApproved);
      return matchesRating && matchesStatus;
    });
  }, [reviews, ratingFilter, statusFilter]);

  const hasFilters = ratingFilter !== "all" || statusFilter !== "all";

  const clearFilters = () => {
    setRatingFilter("all");
    setStatusFilter("all");
  };

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Select
          value={ratingFilter}
          onValueChange={(v) => setRatingFilter(v as RatingFilter)}
        >
          <SelectTrigger className="w-full sm:w-44 bg-background/50">
            <SelectValue placeholder="All Ratings" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Ratings</SelectItem>
            {[5, 4, 3, 2, 1].map((star) => (
              <SelectItem key={star} value={String(star)}>
                <span className="flex items-center gap-1.5">
                  {star}{" "}
                  <Star className="h-3 w-3 fill-foreground text-foreground" />
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={statusFilter}
          onValueChange={(v) => setStatusFilter(v as StatusFilter)}
        >
          <SelectTrigger className="w-full sm:w-44 bg-background/50">
            <SelectValue placeholder="All Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
          </SelectContent>
        </Select>

        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="gap-1 text-muted-foreground"
          >
            <X className="h-3.5 w-3.5" />
            Clear
          </Button>
        )}
      </div>

      {/* Results */}
      {hasFilters && (
        <p className="text-sm text-muted-foreground">
          {filteredReviews.length} of {reviews.length} reviews
        </p>
      )}

      {filteredReviews.length === 0 ? (
        <ReviewsEmptyState
          variant="filtered"
          onClearFilters={clearFilters}
        />
      ) : (
        <div className="space-y-4">
          {filteredReviews.map((r) => (
            <ReviewCard key={r.id} review={r} />
          ))}
        </div>
      )}
    </div>
  );
}

