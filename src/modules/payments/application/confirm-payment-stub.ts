import { prisma } from "@/lib/prisma";
import { createLedgerEntriesForPaidOrder } from "@/modules/ledger/application/create-ledger-entries";

export async function confirmPaymentStub(orderId: string) {
  const payment = await prisma.payment.findUnique({ where: { orderId } });
  if (!payment) {
    throw new Error("Pagamento não encontrado.");
  }

  if (payment.status === "PAID") {
    return payment;
  }

  await prisma.$transaction(async (tx) => {
    await tx.payment.update({
      where: { orderId },
      data: { status: "PAID" },
    });

    await tx.order.update({
      where: { id: orderId },
      data: { status: "PAID" },
    });
  });

  await createLedgerEntriesForPaidOrder(orderId);

  // Stub point: replace this with real PSP webhook confirmation.
  return prisma.payment.findUnique({ where: { orderId } });
}

