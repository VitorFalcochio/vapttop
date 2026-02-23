import { confirmPaymentStub } from "@/modules/payments/application/confirm-payment-stub";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const payment = await confirmPaymentStub(body.orderId);
    return Response.json({ payment, note: "Pagamento STUB confirmado" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Falha ao confirmar pagamento";
    return Response.json({ message }, { status: 400 });
  }
}

