import { describe, expect, it } from "vitest";

import { calculateLedgerBalance } from "@/modules/ledger/domain/calculate-ledger-balance";

describe("calculateLedgerBalance", () => {
  it("should sum seller credit and subtract holds", () => {
    const balance = calculateLedgerBalance([
      { type: "SELLER_CREDIT", amount: 100 },
      { type: "PLATFORM_FEE", amount: 10 },
      { type: "HOLD", amount: 20 },
      { type: "GATEWAY_FEE", amount: 0 },
    ]);

    expect(balance).toBe(80);
  });
});

