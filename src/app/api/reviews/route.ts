import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return Response.json({ message: "Não autorizado" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const order = await prisma.order.findUnique({
      where: { id: body.orderId },
      include: { items: true },
    });

    if (!order || order.status !== "PAID") {
      return Response.json({ message: "Só é possível avaliar pedidos pagos." }, { status: 400 });
    }

    const item = order.items.find((i) => i.productId === body.productId);
    if (!item) {
      return Response.json({ message: "Produto não pertence ao pedido." }, { status: 400 });
    }

    const review = await prisma.review.create({
      data: {
        orderId: body.orderId,
        productId: body.productId,
        storeId: item.storeId,
        buyerId: session.user.id,
        rating: Number(body.rating),
        comment: body.comment,
      },
    });

    return Response.json(review);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erro ao criar review";
    return Response.json({ message }, { status: 400 });
  }
}

