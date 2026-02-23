import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

import { AdminDashboardClient } from "@/modules/stores/web/admin-dashboard-client";

export default async function AdminPage() {
  const session = await auth();

  if (!session?.user || session.user.role !== "ADMIN") {
    return <div className="container-page">Não autorizado.</div>;
  }

  const stores = await prisma.store.findMany({
    include: { owner: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="container-page space-y-6">
      <h1 className="text-3xl font-bold">Painel Admin</h1>
      <AdminDashboardClient
        stores={stores.map((store) => ({
          id: store.id,
          name: store.name,
          slug: store.slug,
          status: store.status,
          ownerEmail: store.owner.email,
        }))}
      />
    </div>
  );
}

