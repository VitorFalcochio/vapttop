"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function ReviewForm({ orderId, productId }: { orderId: string; productId: string }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function submit() {
    setError("");
    const response = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, productId, rating, comment }),
    });

    if (!response.ok) {
      const data = (await response.json()) as { message?: string };
      setError(data.message ?? "Falha ao avaliar");
      return;
    }

    setDone(true);
  }

  if (done) {
    return <p className="text-sm text-emerald-600">Avaliação enviada.</p>;
  }

  return (
    <div className="space-y-2 rounded-md border p-3">
      <Input
        type="number"
        min={1}
        max={5}
        value={rating}
        onChange={(e) => setRating(Number(e.target.value))}
      />
      <Textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Comentário" />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <Button onClick={submit} size="sm">
        Enviar review
      </Button>
    </div>
  );
}

