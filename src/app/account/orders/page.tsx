import Link from "next/link";

import { auth } from "@/auth";
import { currency } from "@/lib/format";
import { listOrdersForBuyer, listOrdersForSeller } from "@/modules/orders/application/order-service";

import { ReviewForm } from "@/components/market/review-form";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function AccountOrdersPage() {
  const session = await auth();

  if (!session?.user) {
    return <div className="container-page">Faça login para ver pedidos.</div>;
  }

  const [buyerOrders, sellerOrders] = await Promise.all([
    listOrdersForBuyer(session.user.id),
    session.user.role === "SELLER" || session.user.role === "ADMIN" ? listOrdersForSeller(session.user.id) : Promise.resolve([]),
  ]);

  return (
    <div className="container-page space-y-8">
      <section>
        <h1 className="text-2xl font-bold">Meus pedidos (comprador)</h1>
        <div className="mt-3 space-y-3">
          {buyerOrders.length === 0 && <Card><CardContent className="p-6">Nenhum pedido ainda.</CardContent></Card>}
          {buyerOrders.map((order) => (
            <Card key={order.id}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Pedido {order.id.slice(0, 8)}</span>
                  <Badge variant={order.status === "PAID" ? "success" : "warning"}>{order.status}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {order.items.map((item) => (
                  <div key={item.id} className="rounded-md border p-3">
                    <p className="font-medium">{item.product.name}</p>
                    <p className="text-sm text-zinc-600">Loja: {item.store.name}</p>
                    <p className="text-sm text-zinc-600">Qtd: {item.quantity}</p>
                    <p className="text-sm text-zinc-600">Subtotal: {currency.format(Number(item.subtotal))}</p>
                    {order.status === "PAID" && <ReviewForm orderId={order.id} productId={item.productId} />}
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {(session.user.role === "SELLER" || session.user.role === "ADMIN") && (
        <section>
          <h2 className="text-2xl font-bold">Pedidos da loja (seller)</h2>
          <div className="mt-3 space-y-3">
            {sellerOrders.length === 0 && <Card><CardContent className="p-6">Nenhum pedido para sua loja.</CardContent></Card>}
            {sellerOrders.map((order) => (
              <Card key={order.id}>
                <CardContent className="p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <p className="font-semibold">Pedido {order.id.slice(0, 8)}</p>
                    <Badge variant={order.status === "PAID" ? "success" : "warning"}>{order.status}</Badge>
                  </div>
                  <p className="text-sm text-zinc-600">Comprador: {order.buyer.name}</p>
                  <p className="text-sm text-zinc-600">Pagamento: {order.payment?.method} / {order.payment?.status}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      <Link href="/" className="text-sm hover:underline">
        Voltar para home
      </Link>
    </div>
  );
}

