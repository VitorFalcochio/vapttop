import { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { checkoutSchema } from "@/modules/orders/domain/checkout-schema";

export async function createOrderFromCheckout(rawInput: unknown, buyerId: string) {
  const input = checkoutSchema.parse(rawInput);

  const products = await prisma.product.findMany({
    where: {
      id: { in: input.items.map((item) => item.productId) },
      active: true,
      store: { status: "APPROVED" },
    },
    include: { inventory: true },
  });

  if (products.length !== input.items.length) {
    throw new Error("Alguns produtos não estão disponíveis.");
  }

  const orderItemsData = input.items.map((item) => {
    const product = products.find((p) => p.id === item.productId);
    if (!product) {
      throw new Error("Produto inválido no carrinho.");
    }

    if (!product.inventory || product.inventory.quantity < item.quantity) {
      throw new Error(`Estoque insuficiente para ${product.name}.`);
    }

    const unitPrice = Number(product.price);
    const subtotal = unitPrice * item.quantity;

    return {
      productId: product.id,
      storeId: product.storeId,
      quantity: item.quantity,
      unitPrice,
      subtotal,
    };
  });

  const total = orderItemsData.reduce((acc, item) => acc + item.subtotal, 0);

  const order = await prisma.$transaction(async (tx) => {
    const created = await tx.order.create({
      data: {
        buyerId,
        status: "AWAITING_PAYMENT",
        total: new Prisma.Decimal(total),
        items: {
          create: orderItemsData.map((item) => ({
            productId: item.productId,
            storeId: item.storeId,
            quantity: item.quantity,
            unitPrice: new Prisma.Decimal(item.unitPrice),
            subtotal: new Prisma.Decimal(item.subtotal),
          })),
        },
        payment: {
          create: {
            method: input.paymentMethod,
            status: "PENDING",
            externalRef: `STUB-${Date.now()}`,
          },
        },
      },
      include: {
        items: true,
        payment: true,
      },
    });

    for (const item of input.items) {
      await tx.inventory.update({
        where: { productId: item.productId },
        data: {
          quantity: {
            decrement: item.quantity,
          },
        },
      });
    }

    return created;
  });

  return order;
}

export async function listOrdersForBuyer(buyerId: string) {
  return prisma.order.findMany({
    where: { buyerId },
    include: {
      items: { include: { product: true, store: true } },
      payment: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function listOrdersForSeller(userId: string) {
  const store = await prisma.store.findFirst({ where: { ownerId: userId } });
  if (!store) {
    return [];
  }

  return prisma.order.findMany({
    where: {
      items: {
        some: {
          storeId: store.id,
        },
      },
    },
    include: {
      buyer: true,
      items: {
        where: { storeId: store.id },
        include: { product: true },
      },
      payment: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

