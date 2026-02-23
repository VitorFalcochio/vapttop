import { describe, expect, it } from "vitest";

import { calculateSellerScore } from "@/modules/reviews/domain/calculate-seller-score";

describe("calculateSellerScore", () => {
  it("should calculate seller score with rating, sales and penalties", () => {
    const score = calculateSellerScore({
      ratingAverage: 4.8,
      paidSalesCount: 20,
      penalties: 0,
    });

    expect(score).toBeCloseTo(9.36, 2);
  });
});

