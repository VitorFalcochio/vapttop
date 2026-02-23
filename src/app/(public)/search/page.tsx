import Link from "next/link";

import { searchProducts } from "@/modules/catalog/application/search-products";

import { ProductCard } from "@/components/market/product-card";
import { Select } from "@/components/ui/select";

type SearchPageProps = {
  searchParams: Promise<{
    q?: string;
    category?: string;
    min?: string;
    max?: string;
    sort?: string;
  }>;
};

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const query = params.q ?? "";
  const category = params.category;
  const min = params.min ? Number(params.min) : undefined;
  const max = params.max ? Number(params.max) : undefined;
  const sort = (params.sort as "relevance" | "price_asc" | "price_desc" | "top_rated") ?? "relevance";

  const products = await searchProducts({
    query,
    categorySlug: category,
    minPrice: min,
    maxPrice: max,
    sort,
  });

  return (
    <div className="container-page space-y-4">
      <h1 className="text-2xl font-bold">Busca de produtos</h1>
      <form className="grid gap-3 rounded-xl border bg-white p-4 md:grid-cols-5">
        <input name="q" defaultValue={query} placeholder="Buscar por nome ou descrição" className="rounded-md border p-2 md:col-span-2" />
        <input name="min" defaultValue={params.min} placeholder="Preço mín." className="rounded-md border p-2" />
        <input name="max" defaultValue={params.max} placeholder="Preço máx." className="rounded-md border p-2" />
        <Select name="sort" defaultValue={sort}>
          <option value="relevance">Relevância</option>
          <option value="price_asc">Preço menor</option>
          <option value="price_desc">Preço maior</option>
          <option value="top_rated">Mais avaliados</option>
        </Select>
        <button className="rounded-md bg-zinc-900 px-4 py-2 text-white">Filtrar</button>
      </form>

      {products.length === 0 ? (
        <div className="rounded-xl border bg-white p-8 text-center text-zinc-600">Nenhum produto encontrado.</div>
      ) : (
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
      )}

      <p className="text-sm text-zinc-600">
        Preparado para Meilisearch: o módulo de busca está isolado em `catalog/application/search-products.ts`.
      </p>
      <Link href="/" className="text-sm hover:underline">
        Voltar para home
      </Link>
    </div>
  );
}

