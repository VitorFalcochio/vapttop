export type SellerScoreInput = {
  ratingAverage: number;
  paidSalesCount: number;
  penalties: number;
};

export function calculateSellerScore(input: SellerScoreInput) {
  return input.ratingAverage * 0.7 + input.paidSalesCount * 0.3 - input.penalties;
}

