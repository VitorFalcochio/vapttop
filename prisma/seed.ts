import { Prisma, PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const DEFAULT_PASSWORD = "123456";

function decimal(value: number) {
  return new Prisma.Decimal(value);
}

async function main() {
  await prisma.review.deleteMany();
  await prisma.ledgerEntry.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.inventory.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();
  await prisma.categoryCommission.deleteMany();
  await prisma.category.deleteMany();
  await prisma.store.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.authenticator.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash(DEFAULT_PASSWORD, 10);

  const admin = await prisma.user.create({
    data: {
      name: "Admin Vapt",
      email: "admin@vapt.local",
      passwordHash,
      role: Role.ADMIN,
    },
  });

  const sellerUsers = await Promise.all(
    [1, 2, 3].map((n) =>
      prisma.user.create({
        data: {
          name: `Seller ${n}`,
          email: `seller${n}@vapt.local`,
          passwordHash,
          role: Role.SELLER,
        },
      })
    )
  );

  const stores = await Promise.all(
    sellerUsers.map((user, idx) =>
      prisma.store.create({
        data: {
          ownerId: user.id,
          name: `Loja ${idx + 1}`,
          slug: `loja-${idx + 1}`,
          cnpj: `12.345.67${idx}/0001-9${idx}`,
          status: "APPROVED",
        },
      })
    )
  );

  const categories = await Promise.all(
    [
      { name: "Eletrônicos", slug: "eletronicos" },
      { name: "Casa", slug: "casa" },
      { name: "Moda", slug: "moda" },
      { name: "Esporte", slug: "esporte" },
      { name: "Livros", slug: "livros" },
      { name: "Games", slug: "games" },
    ].map((category) => prisma.category.create({ data: category }))
  );

  await prisma.categoryCommission.createMany({
    data: [
      { categoryId: categories[0].id, rate: decimal(0.12) },
      { categoryId: categories[5].id, rate: decimal(0.15) },
    ],
  });

  const products: { id: string; storeId: string; categoryId: string; price: number }[] = [];

  for (let i = 1; i <= 30; i += 1) {
    const store = stores[i % stores.length];
    const category = categories[i % categories.length];
    const price = 35 + i * 7;

    const product = await prisma.product.create({
      data: {
        storeId: store.id,
        categoryId: category.id,
        name: `Produto ${i}`,
        slug: `produto-${i}`,
        description: `Descrição do produto ${i} no marketplace MVP.`,
        price: decimal(price),
        active: true,
        images: {
          create: [
            {
              url: `https://placehold.co/640x480?text=Produto+${i}`,
            },
          ],
        },
        inventory: {
          create: {
            quantity: 10 + i,
          },
        },
      },
    });

    products.push({ id: product.id, storeId: store.id, categoryId: category.id, price });
  }

  const buyers = await Promise.all(
    Array.from({ length: 10 }).map((_, index) =>
      prisma.user.create({
        data: {
          name: `Buyer ${index + 1}`,
          email: `buyer${index + 1}@vapt.local`,
          passwordHash,
          role: Role.BUYER,
        },
      })
    )
  );

  for (const buyer of buyers) {
    const selectedProducts = [products[Math.floor(Math.random() * products.length)], products[Math.floor(Math.random() * products.length)]];

    const total = selectedProducts.reduce((acc, product) => acc + product.price, 0);

    const order = await prisma.order.create({
      data: {
        buyerId: buyer.id,
        status: "PAID",
        total: decimal(total),
      },
    });

    for (const product of selectedProducts) {
      await prisma.orderItem.create({
        data: {
          orderId: order.id,
          productId: product.id,
          storeId: product.storeId,
          quantity: 1,
          unitPrice: decimal(product.price),
          subtotal: decimal(product.price),
        },
      });

      const categoryRule = await prisma.categoryCommission.findUnique({ where: { categoryId: product.categoryId } });
      const rate = categoryRule ? Number(categoryRule.rate) : 0.1;
      const platformFee = Math.round(product.price * rate * 100) / 100;
      const sellerCredit = Math.round((product.price - platformFee) * 100) / 100;

      await prisma.ledgerEntry.createMany({
        data: [
          {
            storeId: product.storeId,
            orderId: order.id,
            type: "SELLER_CREDIT",
            amount: decimal(sellerCredit),
            status: "AVAILABLE",
            description: `Crédito seller pedido ${order.id}`,
          },
          {
            storeId: product.storeId,
            orderId: order.id,
            type: "PLATFORM_FEE",
            amount: decimal(platformFee),
            status: "AVAILABLE",
            description: `Comissão pedido ${order.id}`,
          },
          {
            storeId: product.storeId,
            orderId: order.id,
            type: "GATEWAY_FEE",
            amount: decimal(0),
            status: "AVAILABLE",
            description: "Placeholder gateway fee",
          },
          {
            storeId: product.storeId,
            orderId: order.id,
            type: "HOLD",
            amount: decimal(0),
            status: "AVAILABLE",
            description: "Placeholder hold",
          },
        ],
      });

      await prisma.review.create({
        data: {
          orderId: order.id,
          productId: product.id,
          storeId: product.storeId,
          buyerId: buyer.id,
          rating: Math.floor(Math.random() * 2) + 4,
          comment: `Ótimo produto ${product.id.slice(0, 4)}!`,
        },
      });
    }

    await prisma.payment.create({
      data: {
        orderId: order.id,
        method: "PIX",
        status: "PAID",
        externalRef: `SEED-${order.id}`,
      },
    });
  }

  console.log("Seed concluído.");
  console.log(`Admin: ${admin.email} / ${DEFAULT_PASSWORD}`);
  console.log(`Seller exemplo: seller1@vapt.local / ${DEFAULT_PASSWORD}`);
  console.log(`Buyer exemplo: buyer1@vapt.local / ${DEFAULT_PASSWORD}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

