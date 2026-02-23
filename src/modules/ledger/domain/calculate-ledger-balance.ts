export type LedgerLine = {
  type: "PLATFORM_FEE" | "SELLER_CREDIT" | "GATEWAY_FEE" | "HOLD";
  amount: number;
};

export function calculateLedgerBalance(entries: LedgerLine[]) {
  return entries.reduce((acc, entry) => {
    if (entry.type === "SELLER_CREDIT") {
      return acc + entry.amount;
    }
    if (entry.type === "HOLD") {
      return acc - entry.amount;
    }
    return acc;
  }, 0);
}

