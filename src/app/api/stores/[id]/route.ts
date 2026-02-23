import { auth } from "@/auth";
import { adminSetStoreStatus, updateStoreByOwner } from "@/modules/stores/application/store-service";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) {
    return Response.json({ message: "N�o autorizado" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const body = await req.json();

    if (session.user.role === "ADMIN" && body.status) {
      const updated = await adminSetStoreStatus(id, body.status);
      return Response.json(updated);
    }

    if (session.user.role === "SELLER") {
      const updated = await updateStoreByOwner(session.user.id, {
        name: body.name,
        slug: body.slug,
        cnpj: body.cnpj,
      });
      return Response.json(updated);
    }

    return Response.json({ message: "Permiss�o insuficiente" }, { status: 403 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Falha ao atualizar loja";
    return Response.json({ message }, { status: 400 });
  }
}
