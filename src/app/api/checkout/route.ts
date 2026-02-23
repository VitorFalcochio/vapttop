import { auth } from "@/auth";
import { createOrderFromCheckout } from "@/modules/orders/application/order-service";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return Response.json({ message: "Faça login para finalizar compra" }, { status: 401 });
  }

  if (session.user.role !== "BUYER" && session.user.role !== "ADMIN") {
    return Response.json({ message: "Somente compradores podem finalizar" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const order = await createOrderFromCheckout(body, session.user.id);
    return Response.json(order);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erro no checkout";
    return Response.json({ message }, { status: 400 });
  }
}

