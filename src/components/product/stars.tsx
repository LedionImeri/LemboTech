import { Star } from "lucide-react";
import { cn } from "@/lib/cn";

export function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span role="img" aria-label={`${rating} nga 5 yje`} className={cn("flex gap-0.5", className)}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          aria-hidden
          strokeWidth={1.5}
          className={cn("size-4", star <= rating ? "fill-ink" : "text-muted")}
        />
      ))}
    </span>
  );
}
