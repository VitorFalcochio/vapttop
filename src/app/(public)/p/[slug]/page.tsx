import Link from "next/link";
import { notFound } from "next/navigation";

import { currency } from "@/lib/format";
import { prisma } from "@/lib/prisma";

import { AddToCartButton } from "@/components/market/add-to-cart";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      images: true,
      inventory: true,
      store: true,
      category: true,
      reviews: true,
    },
  });

  if (!product) {
    notFound();
  }

  const ratingAvg = product.reviews.length
    ? product.reviews.reduce((acc, review) => acc + review.rating, 0) / product.reviews.length
    : 0;

  return (
    <div className="container-page grid gap-6 lg:grid-cols-2">
      <Card className="overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.images[0]?.url ?? "https://placehold.co/900x600?text=Produto"}
          alt={product.name}
          className="h-full w-full object-cover"
        />
      </Card>

      <div className="space-y-4">
        <Badge variant={product.active ? "success" : "warning"}>{product.active ? "Ativo" : "Inativo"}</Badge>
        <h1 className="text-3xl font-bold">{product.name}</h1>
        <p className="text-zinc-600">{product.description}</p>
        <p className="text-3xl font-extrabold">{currency.format(Number(product.price))}</p>
        <p className="text-sm text-zinc-600">
          Categoria: <Link href={`/c/${product.category.slug}`} className="underline">{product.category.name}</Link>
        </p>
        <p className="text-sm text-zinc-600">
          Loja: <Link href={`/store/${product.store.slug}`} className="underline">{product.store.name}</Link>
        </p>
        <p className="text-sm text-zinc-600">Estoque: {product.inventory?.quantity ?? 0}</p>
        <p className="text-sm text-zinc-600">Avalia��o m�dia: {ratingAvg.toFixed(1)} ?</p>

        <AddToCartButton
          item={{
            productId: product.id,
            name: product.name,
            slug: product.slug,
            price: Number(product.price),
            quantity: 1,
            image: product.images[0]?.url,
          }}
        />

        <Card>
          <CardContent className="p-4 text-sm text-zinc-600">
            Pagamentos STUB: PIX, CARD, PAYPAL, COD com confirma��o manual no checkout.
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
