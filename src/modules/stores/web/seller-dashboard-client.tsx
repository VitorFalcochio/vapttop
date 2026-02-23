"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";

type SellerDashboardClientProps = {
  store: {
    id: string;
    name: string;
    slug: string;
    cnpj: string;
    status: string;
  } | null;
  categories: { id: string; name: string }[];
  products: {
    id: string;
    name: string;
    slug: string;
    price: number;
    quantity: number;
    active: boolean;
  }[];
  balance: number;
  ledgerEntries: {
    id: string;
    type: string;
    amount: number;
    description: string;
    createdAt: string;
  }[];
};

export function SellerDashboardClient(props: SellerDashboardClientProps) {
  const [storeMsg, setStoreMsg] = useState("");
  const [productMsg, setProductMsg] = useState("");

  async function saveStore(formData: FormData) {
    setStoreMsg("");
    const body = {
      name: formData.get("name"),
      slug: formData.get("slug"),
      cnpj: formData.get("cnpj"),
    };

    const url = props.store ? `/api/stores/${props.store.id}` : "/api/stores";
    const method = props.store ? "PATCH" : "POST";
    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    setStoreMsg(response.ok ? "Loja salva. Recarregue a página." : "Falha ao salvar loja.");
  }

  async function createProduct(formData: FormData) {
    setProductMsg("");

    const imageFile = formData.get("image") as File;
    let imageUrl = "";

    if (imageFile && imageFile.size > 0) {
      const uploadData = new FormData();
      uploadData.append("file", imageFile);
      const uploadResponse = await fetch("/api/upload", { method: "POST", body: uploadData });
      if (uploadResponse.ok) {
        const uploadJson = (await uploadResponse.json()) as { url: string };
        imageUrl = uploadJson.url;
      }
    }

    const payload = {
      name: formData.get("name"),
      slug: formData.get("slug"),
      description: formData.get("description"),
      categoryId: formData.get("categoryId"),
      price: Number(formData.get("price")),
      quantity: Number(formData.get("quantity")),
      images: imageUrl ? [imageUrl] : ["https://placehold.co/640x480?text=Produto"],
    };

    const response = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setProductMsg(response.ok ? "Produto criado. Recarregue a página." : "Falha ao criar produto.");
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Minha loja</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={saveStore} className="grid gap-3 md:grid-cols-3">
            <div>
              <Label>Nome da loja</Label>
              <Input name="name" defaultValue={props.store?.name} required />
            </div>
            <div>
              <Label>Slug</Label>
              <Input name="slug" defaultValue={props.store?.slug} required />
            </div>
            <div>
              <Label>CNPJ</Label>
              <Input name="cnpj" defaultValue={props.store?.cnpj} required />
            </div>
            <Button type="submit" className="md:col-span-3 md:w-fit">
              Salvar loja
            </Button>
          </form>
          {props.store && <p className="mt-2 text-sm text-zinc-600">Status atual: {props.store.status}</p>}
          {storeMsg && <p className="mt-2 text-sm">{storeMsg}</p>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Novo produto</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createProduct} className="grid gap-3 md:grid-cols-3">
            <Input name="name" placeholder="Nome" required />
            <Input name="slug" placeholder="slug-produto" required />
            <Input name="price" type="number" step="0.01" placeholder="Preço" required />
            <Input name="quantity" type="number" placeholder="Estoque" required />
            <Select name="categoryId" required>
              <option value="">Categoria</option>
              {props.categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </Select>
            <Input name="image" type="file" accept="image/*" />
            <Input name="description" placeholder="Descrição" className="md:col-span-3" required />
            <Button type="submit" className="md:col-span-3 md:w-fit">
              Criar produto
            </Button>
          </form>
          {productMsg && <p className="mt-2 text-sm">{productMsg}</p>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Produtos cadastrados</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {props.products.length === 0 && <p className="text-sm text-zinc-600">Nenhum produto cadastrado.</p>}
          {props.products.map((product) => (
            <div key={product.id} className="rounded-md border p-3 text-sm">
              {product.name} | {product.slug} | R$ {product.price.toFixed(2)} | estoque: {product.quantity} | {product.active ? "ativo" : "inativo"}
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Saldo a receber</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold">R$ {props.balance.toFixed(2)}</p>
          <p className="mb-3 text-sm text-zinc-600">(soma de SELLER_CREDIT - HOLD)</p>
          <div className="space-y-2">
            {props.ledgerEntries.map((entry) => (
              <div key={entry.id} className="rounded-md border p-3 text-sm">
                {entry.type} | R$ {entry.amount.toFixed(2)} | {entry.description}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

