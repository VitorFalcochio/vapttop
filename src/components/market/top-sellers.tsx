import Link from "next/link";

import { getTopSellers } from "@/modules/catalog/application/search-products";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export async function TopSellers() {
  const sellers = await getTopSellers(5);

  if (!sellers.length) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Top vendedores</CardTitle>
        </CardHeader>
        <CardContent>Nenhum vendedor ranqueado ainda.</CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Top vendedores</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {sellers.map((seller, index) => (
          <div key={seller.id} className="flex items-center justify-between rounded-md border p-3">
            <Link href={`/store/${seller.slug}`} className="font-medium hover:underline">
              {index + 1}. {seller.name}
            </Link>
            <span className="text-sm text-zinc-600">
              Score {seller.score.toFixed(2)} | {seller.ratingAvg.toFixed(1)}? | {seller.paidSales} vendas
            </span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

