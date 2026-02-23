"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { currency } from "@/lib/format";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";

type CartItem = {
  productId: string;
  name: string;
  price: number;
  quantity: number;
};

const CART_KEY = "vapt_cart";

export default function CheckoutPage() {
  const router = useRouter();
  const [items] = useState<CartItem[]>(() => {
    if (typeof window === "undefined") {
      return [];
    }
    const raw = localStorage.getItem(CART_KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  });
  const [paymentMethod, setPaymentMethod] = useState("PIX");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const total = useMemo(() => items.reduce((acc, item) => acc + item.price * item.quantity, 0), [items]);

  async function handleCreateOrder() {
    if (!items.length) {
      return;
    }

    setLoading(true);
    setMessage("");

    const response = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
        paymentMethod,
      }),
    });

    const data = (await response.json()) as { id?: string; message?: string };

    if (!response.ok || !data.id) {
      setMessage(data.message ?? "Falha ao criar pedido.");
      setLoading(false);
      return;
    }

    const paymentResponse = await fetch("/api/payments/confirm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId: data.id }),
    });

    if (!paymentResponse.ok) {
      setMessage("Pedido criado, mas falhou na confirmação de pagamento STUB.");
      setLoading(false);
      return;
    }

    localStorage.removeItem(CART_KEY);
    setMessage("Pedido e pagamento STUB confirmados com sucesso.");
    setLoading(false);
    router.push("/account/orders");
    router.refresh();
  }

  return (
    <div className="container-page space-y-4">
      <h1 className="text-2xl font-bold">Checkout</h1>
      <Card>
        <CardHeader>
          <CardTitle>Resumo do pedido</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {items.map((item) => (
            <div key={item.productId} className="flex items-center justify-between">
              <span>
                {item.name} x {item.quantity}
              </span>
              <span>{currency.format(item.price * item.quantity)}</span>
            </div>
          ))}
          <hr />
          <div className="flex items-center justify-between font-bold">
            <span>Total</span>
            <span>{currency.format(total)}</span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Pagamento (STUB)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
            <option value="PIX">PIX</option>
            <option value="CARD">Cartão</option>
            <option value="PAYPAL">PayPal</option>
            <option value="COD">Pagamento na entrega</option>
          </Select>
          <p className="text-sm text-zinc-600">
            Stub ativo: a confirmação marca Payment=PAID e Order=PAID. Integração PSP real entra em `/api/payments/confirm`.
          </p>
          {message && <p className="text-sm text-zinc-700">{message}</p>}
          <Button onClick={handleCreateOrder} disabled={loading || !items.length}>
            {loading ? "Processando..." : "Confirmar pagamento STUB"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

