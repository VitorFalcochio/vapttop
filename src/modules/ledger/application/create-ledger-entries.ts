import { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { calculateCommission } from "@/modules/ledger/domain/calculate-commission";

const DEFAULT_RATE = 0.1;

export async function createLedgerEntriesForPaidOrder(orderId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: {
        include: {
          product: true,
        },
      },
    },
  });

  if (!order) {
    throw new Error("Pedido não encontrado.");
  }

  for (const item of order.items) {
    const categoryRule = await prisma.categoryCommission.findUnique({
      where: { categoryId: item.product.categoryId },
    });
    const rate = categoryRule ? Number(categoryRule.rate) : DEFAULT_RATE;

    const { platformFee, sellerCredit } = calculateCommission({
      grossItemTotal: Number(item.subtotal),
      commissionRate: rate,
    });

    await prisma.ledgerEntry.createMany({
      data: [
        {
          storeId: item.storeId,
          orderId,
          type: "SELLER_CREDIT",
          amount: new Prisma.Decimal(sellerCredit),
          status: "AVAILABLE",
          description: `Crédito do seller no pedido ${orderId}`,
        },
        {
          storeId: item.storeId,
          orderId,
          type: "PLATFORM_FEE",
          amount: new Prisma.Decimal(platformFee),
          status: "AVAILABLE",
          description: `Comissão da plataforma no pedido ${orderId}`,
        },
        {
          storeId: item.storeId,
          orderId,
          type: "GATEWAY_FEE",
          amount: new Prisma.Decimal(0),
          status: "AVAILABLE",
          description: "Placeholder gateway fee (MVP)",
        },
        {
          storeId: item.storeId,
          orderId,
          type: "HOLD",
          amount: new Prisma.Decimal(0),
          status: "AVAILABLE",
          description: "Placeholder hold (MVP)",
        },
      ],
    });
  }
}

