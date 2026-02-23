import Link from "next/link";

import { prisma } from "@/lib/prisma";
import { searchProducts } from "@/modules/catalog/application/search-products";

import { ProductCard } from "@/components/market/product-card";
import { TopSellers } from "@/components/market/top-sellers";

export default async function HomePage() {
  const [categories, products] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    searchProducts({ sort: "relevance" }),
  ]);

  return (
    <div className="container-page space-y-8">
      <section className="rounded-2xl bg-zinc-900 p-8 text-white">
        <p className="text-sm uppercase tracking-[0.2em] text-zinc-300">Marketplace MVP</p>
        <h1 className="mt-3 text-3xl font-bold">Compre em lojas brasileiras com checkout rápido</h1>
        <p className="mt-2 max-w-3xl text-zinc-300">
          MVP em Next.js com carrinho, pedidos, pagamento stub, comissão por venda, reputação de sellers e painéis.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold">Categorias</h2>
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <Link key={category.id} href={`/c/${category.slug}`} className="rounded-full border bg-white px-4 py-2 text-sm hover:bg-zinc-100">
              {category.name}
            </Link>
          ))}
        </div>
      </section>

      <TopSellers />

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Ofertas em destaque</h2>
          <Link href="/search" className="text-sm text-zinc-700 hover:underline">
            Ver tudo
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {products.slice(0, 12).map((product) => (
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
      </section>
    </div>
  );
}

