import Link from "next/link";
import { formatDate } from "@/lib/format";
import { loginPath } from "@/lib/return-path";
import { getReviews } from "@/server/reviews/queries";
import { ReviewForm } from "./review-form";
import { Stars } from "./stars";

export async function Reviews({ productId, slug }: { productId: string; slug: string }) {
  const { isSignedIn, own, average, count, reviews } = await getReviews(productId);

  return (
    <div className="mt-8 grid gap-12 lg:grid-cols-[22rem_1fr] lg:gap-16">
      <div>
        {average !== null && (
          <div className="mb-8 flex items-center gap-4">
            <p className="text-4xl font-semibold tabular-nums">
              {average.toFixed(1).replace(".", ",")}
            </p>
            <div className="text-sm text-muted">
              <Stars rating={Math.round(average)} className="mb-1 text-ink" />
              {count} {count === 1 ? "vlerësim" : "vlerësime"}
            </div>
          </div>
        )}
        {isSignedIn ? (
          <ReviewForm productId={productId} own={own} />
        ) : (
          <p className="text-sm text-muted">
            <Link
              href={loginPath(`/produkt/${slug}`)}
              className="font-medium text-ink underline underline-offset-4"
            >
              Hyr në llogari
            </Link>{" "}
            për të lënë një vlerësim.
          </p>
        )}
      </div>
      {reviews.length === 0 ? (
        <p className="text-muted">Ende nuk ka vlerësime për këtë produkt.</p>
      ) : (
        <div className="min-w-0">
          <ul className="divide-y divide-line border-y border-line">
            {reviews.map(({ id, rating, comment, createdAt, author }) => (
              <li key={id} className="py-6">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <Stars rating={rating} />
                  <p className="text-sm">
                    <span className="font-medium">{author}</span>{" "}
                    <span className="text-muted">{formatDate(createdAt)}</span>
                  </p>
                </div>
                {comment && (
                  <p className="mt-3 max-w-prose leading-relaxed break-words whitespace-pre-line">
                    {comment}
                  </p>
                )}
              </li>
            ))}
          </ul>
          {count > reviews.length && (
            <p className="mt-4 text-sm text-muted">
              Shfaqen {reviews.length} vlerësimet më të reja.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
