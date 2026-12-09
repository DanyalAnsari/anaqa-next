"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Star, Send, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { submitReview } from "../_actions/product-actions";

interface ReviewData {
  id: string;
  rating: number;
  title: string;
  comment: string;
  isVerifiedPurchase: boolean;
  createdAt: string;
  userName: string;
}

interface ProductReviewsProps {
  productId: string;
  reviews: ReviewData[];
  totalReviews: number;
  averageRating: number;
}

export function ProductReviews({
  productId,
  reviews,
  totalReviews,
  averageRating,
}: ProductReviewsProps) {
  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
      <div className="space-y-8 lg:col-span-4">
      <div>
        <p className="eyebrow">Reviews</p>
        <h2 className="display-md mt-4">In their words</h2>
      </div>

      {totalReviews > 0 && (
        <div className="flex items-end gap-4 border-y py-5">
          <p className="font-serif text-5xl leading-none tabular-nums">
            {averageRating.toFixed(1)}
          </p>
          <div className="pb-1">
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={cn(
                    "h-4 w-4",
                    star <= Math.round(averageRating)
                      ? "fill-foreground text-foreground"
                      : "fill-muted text-muted",
                  )}
                />
              ))}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              From {totalReviews} {totalReviews === 1 ? "review" : "reviews"}
            </p>
          </div>
        </div>
      )}

      <ReviewForm productId={productId} />
      </div>

      <div className="lg:col-span-8">
      {reviews.length === 0 ? (
        <div className="border-y py-16 text-center">
          <p className="font-serif text-2xl">No reviews yet</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Be the first to share how this piece wears.
          </p>
        </div>
      ) : (
        <div className="divide-y border-y">
          {reviews.map((r) => (
            <ReviewCard key={r.id} review={r} />
          ))}
        </div>
      )}
      </div>
    </div>
  );
}

function ReviewCard({ review }: { review: ReviewData }) {
  return (
    <article className="space-y-3 py-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={cn(
                    "h-4 w-4",
                    star <= review.rating
                      ? "fill-foreground text-foreground"
                      : "fill-muted text-muted",
                  )}
                />
              ))}
            </div>
            {review.isVerifiedPurchase && (
              <Badge variant="outline">
                Verified Purchase
              </Badge>
            )}
          </div>
          <h3 className="font-serif text-lg">{review.title}</h3>
        </div>
        <span className="text-xs text-muted-foreground whitespace-nowrap">
          {new Date(review.createdAt).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </span>
      </div>
      <p className="text-sm text-muted-foreground leading-relaxed">
        {review.comment}
      </p>
      <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">{review.userName}</p>
    </article>
  );
}

function ReviewForm({ productId }: { productId: string }) {
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (rating === 0) {
      toast.error("Please select a rating");
      return;
    }
    if (!title.trim()) {
      toast.error("Please add a title");
      return;
    }
    if (!comment.trim() || comment.trim().length < 10) {
      toast.error("Review must be at least 10 characters");
      return;
    }

    startTransition(async () => {
      const result = await submitReview(productId, {
        rating,
        title: title.trim(),
        comment: comment.trim(),
      });

      if (result.success) {
        toast.success("Review submitted!", {
          description:
            "Thank you for your feedback. It will be visible after moderation.",
        });
        setRating(0);
        setTitle("");
        setComment("");
      } else {
        toast.error(result.error);
      }
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4"
    >
      <h3 className="text-xs font-medium uppercase tracking-[0.14em]">Write a review</h3>

      {/* Stars */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Your Rating</label>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onMouseEnter={() => setHovered(star)}
              onMouseLeave={() => setHovered(0)}
              onClick={() => setRating(star)}
              className="p-0.5"
              disabled={isPending}
            >
              <Star
                className={cn(
                  "h-6 w-6 transition-colors",
                  star <= (hovered || rating)
                    ? "fill-foreground text-foreground"
                    : "text-muted-foreground/30 hover:fill-foreground/60 hover:text-foreground/60",
                )}
              />
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="review-title" className="text-sm font-medium">
          Title
        </label>
        <Input
          id="review-title"
          placeholder="Summarize your experience"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={100}
          disabled={isPending}
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="review-comment" className="text-sm font-medium">
          Your Review
        </label>
        <Textarea
          id="review-comment"
          placeholder="Tell others about your experience with this product..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={4}
          maxLength={1000}
          disabled={isPending}
          className="resize-none"
        />
        <p className="text-xs text-muted-foreground text-right">
          {comment.length}/1000
        </p>
      </div>

      <Button type="submit" disabled={isPending} className="w-full sm:w-auto">
        {isPending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Submitting…
          </>
        ) : (
          <>
            <Send className="mr-2 h-4 w-4" />
            Submit Review
          </>
        )}
      </Button>
    </form>
  );
}
