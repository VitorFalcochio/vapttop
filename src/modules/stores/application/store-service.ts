import { prisma } from "@/lib/prisma";

export async function getSellerStoreByUser(userId: string) {
  return prisma.store.findFirst({ where: { ownerId: userId } });
}

export async function createStore(data: { ownerId: string; name: string; slug: string; cnpj: string }) {
  return prisma.store.create({
    data: {
      ownerId: data.ownerId,
      name: data.name,
      slug: data.slug,
      cnpj: data.cnpj,
      status: "PENDING",
    },
  });
}

export async function updateStoreByOwner(
  ownerId: string,
  data: {
    name: string;
    slug: string;
    cnpj: string;
  }
) {
  const store = await prisma.store.findFirst({ where: { ownerId } });
  if (!store) {
    throw new Error("Loja não encontrada.");
  }

  return prisma.store.update({
    where: { id: store.id },
    data,
  });
}

export async function adminSetStoreStatus(id: string, status: "APPROVED" | "SUSPENDED") {
  return prisma.store.update({ where: { id }, data: { status } });
}

