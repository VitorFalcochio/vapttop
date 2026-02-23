import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { createStore } from "@/modules/stores/application/store-service";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user || (session.user.role !== "SELLER" && session.user.role !== "ADMIN")) {
    return Response.json({ message: "Não autorizado" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const store = await createStore({
      ownerId: session.user.id,
      name: body.name,
      slug: body.slug,
      cnpj: body.cnpj,
    });

    return Response.json(store);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Falha ao criar loja";
    return Response.json({ message }, { status: 400 });
  }
}

export async function GET() {
  const stores = await prisma.store.findMany({
    include: { owner: true },
    orderBy: { createdAt: "desc" },
  });
  return Response.json(stores);
}

