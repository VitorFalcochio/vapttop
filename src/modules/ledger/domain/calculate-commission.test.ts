import { describe, expect, it } from "vitest";

import { calculateCommission } from "@/modules/ledger/domain/calculate-commission";

describe("calculateCommission", () => {
  it("should calculate platform fee and seller credit", () => {
    const result = calculateCommission({ grossItemTotal: 100, commissionRate: 0.1 });

    expect(result.platformFee).toBe(10);
    expect(result.sellerCredit).toBe(90);
  });
});

