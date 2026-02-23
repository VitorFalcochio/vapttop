import { prisma } from "@/lib/prisma";
import { calculateLedgerBalance } from "@/modules/ledger/domain/calculate-ledger-balance";

export async function getSellerLedgerSummary(storeId: string) {
  const entries = await prisma.ledgerEntry.findMany({
    where: { storeId },
    orderBy: { createdAt: "desc" },
  });

  const balance = calculateLedgerBalance(
    entries.map((entry) => ({
      type: entry.type,
      amount: Number(entry.amount),
    }))
  );

  return { balance, entries };
}

