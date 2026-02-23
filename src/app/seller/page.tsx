import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getSellerLedgerSummary } from "@/modules/ledger/application/get-seller-ledger-summary";

import { SellerDashboardClient } from "@/modules/stores/web/seller-dashboard-client";

export default async function SellerPage() {
  const session = await auth();

  if (!session?.user) {
    return <div className="container-page">Não autorizado.</div>;
  }

  const [store, categories] = await Promise.all([
    prisma.store.findFirst({
      where: { ownerId: session.user.id },
      include: {
        products: {
          include: { inventory: true },
          orderBy: { createdAt: "desc" },
        },
      },
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  const ledgerData = store
    ? await getSellerLedgerSummary(store.id)
    : {
        balance: 0,
        entries: [],
      };

  return (
    <div className="container-page space-y-6">
      <h1 className="text-3xl font-bold">Painel do vendedor</h1>
      <SellerDashboardClient
        store={
          store
            ? {
                id: store.id,
                name: store.name,
                slug: store.slug,
                cnpj: store.cnpj,
                status: store.status,
              }
            : null
        }
        categories={categories}
        products={
          store?.products.map((product) => ({
            id: product.id,
            name: product.name,
            slug: product.slug,
            price: Number(product.price),
            quantity: product.inventory?.quantity ?? 0,
            active: product.active,
          })) ?? []
        }
        balance={ledgerData.balance}
        ledgerEntries={ledgerData.entries.map((entry) => ({
          id: entry.id,
          type: entry.type,
          amount: Number(entry.amount),
          description: entry.description,
          createdAt: entry.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}

