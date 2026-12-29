import "server-only";
import { getCurrentUser } from "@/server/auth/session";
import { db } from "@/server/db";

const VISIBLE_REVIEWS = 20;

/** The newest reviews of a product, its average, and the signed-in customer's own. */
export async function getReviews(productId: string) {
  const user = await getCurrentUser();
  const [summary, reviews, own] = await Promise.all([
    db.review.aggregate({ where: { productId }, _avg: { rating: true }, _count: true }),
    db.review.findMany({
      where: { productId },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: VISIBLE_REVIEWS,
      select: {
        id: true,
        rating: true,
        comment: true,
        createdAt: true,
        user: { select: { firstName: true, lastName: true } },
      },
    }),
    user &&
      db.review.findUnique({
        where: { userId_productId: { userId: user.id, productId } },
        select: { rating: true, comment: true },
      }),
  ]);

  return {
    isSignedIn: user !== null,
    own,
    average: summary._avg.rating,
    count: summary._count,
    reviews: reviews.map(({ user: { firstName, lastName }, ...review }) => ({
      ...review,
      // Full names stay private.
      author: `${firstName} ${[...lastName][0] ?? ""}.`,
    })),
  };
}
