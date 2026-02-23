"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { currency } from "@/lib/format";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type CartItem = {
  productId: string;
  name: string;
  slug: string;
  price: number;
  quantity: number;
  image?: string;
};

const CART_KEY = "vapt_cart";

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>(() => {
    if (typeof window === "undefined") {
      return [];
    }
    const raw = localStorage.getItem(CART_KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  });

  function removeItem(productId: string) {
    const next = items.filter((item) => item.productId !== productId);
    setItems(next);
    localStorage.setItem(CART_KEY, JSON.stringify(next));
  }

  const total = useMemo(() => items.reduce((acc, item) => acc + item.price * item.quantity, 0), [items]);

  return (
    <div className="container-page space-y-4">
      <h1 className="text-2xl font-bold">Carrinho</h1>
      {items.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            Seu carrinho está vazio. <Link href="/search" className="underline">Buscar produtos</Link>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="space-y-3">
            {items.map((item) => (
              <Card key={item.productId}>
                <CardContent className="flex items-center justify-between p-4">
                  <div>
                    <Link href={`/p/${item.slug}`} className="font-medium hover:underline">
                      {item.name}
                    </Link>
                    <p className="text-sm text-zinc-600">Qtd: {item.quantity}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="font-semibold">{currency.format(item.price * item.quantity)}</p>
                    <Button variant="outline" onClick={() => removeItem(item.productId)}>
                      Remover
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Resumo</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-between">
              <p>Total: {currency.format(total)}</p>
              <Link href="/checkout" className="rounded-md bg-zinc-900 px-4 py-2 text-white">
                Ir para checkout
              </Link>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

