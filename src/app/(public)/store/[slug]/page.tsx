import Link from "next/link";
import { notFound } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { getStoreReputation } from "@/modules/reviews/application/get-store-reputation";

import { ProductCard } from "@/components/market/product-card";

export default async function StorePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const store = await prisma.store.findUnique({
    where: { slug },
    include: {
      products: {
        where: { active: true },
        include: { images: true, reviews: true },
      },
    },
  });

  if (!store) {
    notFound();
  }

  const reputation = await getStoreReputation(store.id);

  return (
    <div className="container-page space-y-4">
      <div className="rounded-xl border bg-white p-6">
        <h1 className="text-3xl font-bold">{store.name}</h1>
        <p className="mt-1 text-zinc-600">Status: {store.status}</p>
        <p className="mt-1 text-zinc-600">Score: {reputation.score.toFixed(2)}</p>
        <p className="mt-1 text-zinc-600">
          M�dia {reputation.ratingAverage.toFixed(1)} ? | {reputation.paidSales} vendas | {reputation.reviewCount} reviews
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {store.products.map((product) => (
          <ProductCard
            key={product.id}
            id={product.id}
            slug={product.slug}
            name={product.name}
            price={Number(product.price)}
            image={product.images[0]?.url}
            storeName={store.name}
            avgRating={
              product.reviews.length
                ? product.reviews.reduce((acc, review) => acc + review.rating, 0) / product.reviews.length
                : 0
            }
          />
        ))}
      </div>
      <Link href="/" className="text-sm hover:underline">
        Voltar para home
      </Link>
    </div>
  );
}
