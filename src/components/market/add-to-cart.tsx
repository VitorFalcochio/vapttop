"use client";

import { Button } from "@/components/ui/button";

type CartItem = {
  productId: string;
  name: string;
  slug: string;
  price: number;
  quantity: number;
  image?: string;
};

const CART_KEY = "vapt_cart";

export function AddToCartButton({ item }: { item: CartItem }) {
  function handleClick() {
    const raw = localStorage.getItem(CART_KEY);
    const parsed = raw ? (JSON.parse(raw) as CartItem[]) : [];
    const existing = parsed.find((i) => i.productId === item.productId);

    let next: CartItem[];
    if (existing) {
      next = parsed.map((i) => (i.productId === item.productId ? { ...i, quantity: i.quantity + item.quantity } : i));
    } else {
      next = [...parsed, item];
    }

    localStorage.setItem(CART_KEY, JSON.stringify(next));
    alert("Produto adicionado ao carrinho.");
  }

  return <Button onClick={handleClick}>Adicionar ao carrinho</Button>;
}

