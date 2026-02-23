import Link from "next/link";
import { notFound } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { searchProducts } from "@/modules/catalog/application/search-products";

import { ProductCard } from "@/components/market/product-card";

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = await prisma.category.findUnique({ where: { slug } });

  if (!category) {
    notFound();
  }

  const products = await searchProducts({ categorySlug: slug, sort: "relevance" });

  return (
    <div className="container-page space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Categoria: {category.name}</h1>
        <Link href="/search" className="text-sm hover:underline">
          Busca avan�ada
        </Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            id={product.id}
            slug={product.slug}
            name={product.name}
            price={Number(product.price)}
            image={product.images[0]?.url}
            storeName={product.store.name}
            avgRating={product.avgRating}
          />
        ))}
      </div>
    </div>
  );
}
