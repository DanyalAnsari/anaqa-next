import { Star } from "lucide-react";

export default function ProductRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`h-4 w-4 ${
            i <= Math.round(rating)
              ? "text-foreground fill-foreground"
              : "text-muted-foreground/30"
          }`}
        />
      ))}
    </div>
  );
}
