"use client";

import { useMemo, useState } from "react";

import { currency } from "@/lib/format";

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

export function useCart() {
  const [items, setItems] = useState<CartItem[]>(() => {
    if (typeof window === "undefined") {
      return [];
    }
    const raw = localStorage.getItem(CART_KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  });

  const total = useMemo(() => items.reduce((acc, item) => acc + item.price * item.quantity, 0), [items]);

  function addItem(item: CartItem) {
    setItems((prev) => {
      const found = prev.find((p) => p.productId === item.productId);
      const next = found
        ? prev.map((p) => (p.productId === item.productId ? { ...p, quantity: p.quantity + item.quantity } : p))
        : [...prev, item];
      localStorage.setItem(CART_KEY, JSON.stringify(next));
      return next;
    });
  }

  function removeItem(productId: string) {
    setItems((prev) => {
      const next = prev.filter((item) => item.productId !== productId);
      localStorage.setItem(CART_KEY, JSON.stringify(next));
      return next;
    });
  }

  function clear() {
    localStorage.removeItem(CART_KEY);
    setItems([]);
  }

  return { items, total, addItem, removeItem, clear, currency };
}

export function AddToCartButton({ item }: { item: CartItem }) {
  const { addItem } = useCart();

  return (
    <Button
      onClick={() => {
        addItem(item);
        alert("Produto adicionado ao carrinho");
      }}
    >
      Adicionar ao carrinho
    </Button>
  );
}

