"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";

type AdminStore = {
  id: string;
  name: string;
  slug: string;
  status: string;
  ownerEmail: string;
};

export function AdminDashboardClient({ stores }: { stores: AdminStore[] }) {
  const [message, setMessage] = useState("");

  async function updateStatus(id: string, status: "APPROVED" | "SUSPENDED") {
    const response = await fetch(`/api/stores/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });

    setMessage(response.ok ? `Loja atualizada para ${status}. Recarregue a página.` : "Falha ao atualizar loja.");
  }

  return (
    <div className="space-y-3">
      {message && <p className="text-sm">{message}</p>}
      {stores.map((store) => (
        <div key={store.id} className="rounded-md border bg-white p-4">
          <p className="font-semibold">{store.name}</p>
          <p className="text-sm text-zinc-600">{store.slug}</p>
          <p className="text-sm text-zinc-600">Owner: {store.ownerEmail}</p>
          <p className="text-sm text-zinc-600">Status: {store.status}</p>
          <div className="mt-2 flex gap-2">
            <Button size="sm" onClick={() => updateStatus(store.id, "APPROVED")}>
              Aprovar
            </Button>
            <Button size="sm" variant="destructive" onClick={() => updateStatus(store.id, "SUSPENDED")}>
              Suspender
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}

