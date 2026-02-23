import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user || (session.user.role !== "SELLER" && session.user.role !== "ADMIN")) {
    return Response.json({ message: "N�o autorizado" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const body = await req.json();

    const product = await prisma.product.update({
      where: { id },
      data: {
        name: body.name,
        slug: body.slug,
        description: body.description,
        price: body.price,
        active: body.active,
        categoryId: body.categoryId,
        inventory: body.quantity !== undefined ? { upsert: { create: { quantity: Number(body.quantity) }, update: { quantity: Number(body.quantity) } } } : undefined,
      },
      include: { inventory: true, images: true },
    });

    return Response.json(product);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Falha ao atualizar produto";
    return Response.json({ message }, { status: 400 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user || (session.user.role !== "SELLER" && session.user.role !== "ADMIN")) {
    return Response.json({ message: "N�o autorizado" }, { status: 401 });
  }

  const { id } = await params;

  await prisma.product.update({ where: { id }, data: { active: false } });

  return Response.json({ ok: true });
}
