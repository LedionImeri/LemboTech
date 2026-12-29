"use client";

import { Star } from "lucide-react";
import { useId, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { TextAreaField } from "@/components/ui/field";
import { cn } from "@/lib/cn";
import { MAX_COMMENT } from "@/lib/validation/review";
import { deleteReviewAction, saveReviewAction } from "@/server/reviews/actions";
import type { ReviewResult } from "@/server/reviews/actions";

type ReviewFormProps = {
  productId: string;
  own: { rating: number; comment: string | null } | null;
};

export function ReviewForm({ productId, own }: ReviewFormProps) {
  const id = useId();
  const [rating, setRating] = useState(own?.rating ?? 0);
  const [comment, setComment] = useState(own?.comment ?? "");
  const [result, setResult] = useState<ReviewResult | null>(null);
  const [isPending, startTransition] = useTransition();

  function run(action: () => Promise<ReviewResult>, onSuccess?: () => void) {
    if (isPending) return;
    startTransition(async () => {
      try {
        const outcome = await action();
        setResult(outcome);
        if (outcome.ok) onSuccess?.();
      } catch {
        setResult({ ok: false, message: "Diçka shkoi keq. Provo përsëri." });
      }
    });
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        run(() => saveReviewAction(productId, { rating, comment }));
      }}
    >
      <fieldset>
        <legend className="text-sm font-medium">
          {own ? "Vlerësimi yt" : "Vlerëso këtë produkt"}
        </legend>
        <div className="mt-2 -ml-1.5 flex">
          {[1, 2, 3, 4, 5].map((star) => (
            <label
              key={star}
              className="flex size-11 cursor-pointer items-center justify-center rounded-control has-focus-visible:outline-2"
            >
              <input
                type="radio"
                name={`${id}-rating`}
                value={star}
                checked={rating === star}
                onChange={() => setRating(star)}
                className="sr-only"
              />
              <span className="sr-only">{star === 1 ? "1 yll" : `${star} yje`}</span>
              <Star
                aria-hidden
                strokeWidth={1.5}
                className={cn("size-7", star <= rating ? "fill-ink" : "text-muted")}
              />
            </label>
          ))}
        </div>
      </fieldset>
      <TextAreaField
        label="Komenti (opsional)"
        hint="Me vlerësimin shfaqen emri yt dhe shkronja e parë e mbiemrit."
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        maxLength={MAX_COMMENT}
        className="mt-4"
      />
      <div className="mt-4 flex flex-wrap gap-3">
        <Button type="submit" aria-disabled={isPending}>
          {isPending ? "Duke ruajtur…" : own ? "Ruaj ndryshimet" : "Dërgo vlerësimin"}
        </Button>
        {own && (
          <Button
            variant="secondary"
            aria-disabled={isPending}
            onClick={() =>
              run(
                () => deleteReviewAction(productId),
                () => {
                  setRating(0);
                  setComment("");
                },
              )
            }
          >
            Fshi vlerësimin
          </Button>
        )}
      </div>
      <p role="status" className={cn("mt-4 min-h-6 text-sm", !result?.ok && "text-danger")}>
        {!isPending && result?.message}
      </p>
    </form>
  );
}
