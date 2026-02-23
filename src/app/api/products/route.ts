import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user || (session.user.role !== "SELLER" && session.user.role !== "ADMIN")) {
    return Response.json({ message: "Não autorizado" }, { status: 401 });
  }

  try {
    const body = await req.json();

    const existingStore = await prisma.store.findFirst({ where: { ownerId: session.user.id } });
    if (!existingStore) {
      return Response.json({ message: "Crie sua loja antes de cadastrar produtos." }, { status: 400 });
    }

    const product = await prisma.product.create({
      data: {
        storeId: existingStore.id,
        categoryId: body.categoryId,
        name: body.name,
        slug: body.slug,
        description: body.description,
        price: body.price,
        active: true,
        images: {
          create: body.images?.map((url: string) => ({ url })) ?? [],
        },
        inventory: {
          create: {
            quantity: Number(body.quantity ?? 0),
          },
        },
      },
      include: { images: true, inventory: true },
    });

    return Response.json(product);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Falha ao criar produto";
    return Response.json({ message }, { status: 400 });
  }
}

export async function GET() {
  const products = await prisma.product.findMany({
    include: { images: true, category: true, store: true, inventory: true },
    orderBy: { createdAt: "desc" },
  });

  return Response.json(products);
}

