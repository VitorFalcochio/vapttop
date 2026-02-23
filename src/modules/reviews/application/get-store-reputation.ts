import { prisma } from "@/lib/prisma";
import { calculateSellerScore } from "@/modules/reviews/domain/calculate-seller-score";

export async function getStoreReputation(storeId: string) {
  const [reviews, paidSales] = await Promise.all([
    prisma.review.findMany({ where: { storeId } }),
    prisma.orderItem.count({ where: { storeId, order: { status: "PAID" } } }),
  ]);

  const ratingAverage = reviews.length ? reviews.reduce((acc, review) => acc + review.rating, 0) / reviews.length : 0;
  const penalties = 0;
  const score = calculateSellerScore({ ratingAverage, paidSalesCount: paidSales, penalties });

  return {
    ratingAverage,
    paidSales,
    penalties,
    score,
    reviewCount: reviews.length,
  };
}

