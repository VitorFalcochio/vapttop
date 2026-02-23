import Link from "next/link";

import { currency } from "@/lib/format";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type ProductCardProps = {
  id: string;
  slug: string;
  name: string;
  price: number;
  image?: string;
  storeName: string;
  avgRating: number;
};

export function ProductCard({ slug, name, price, image, storeName, avgRating }: ProductCardProps) {
  return (
    <Card className="overflow-hidden">
      <div className="aspect-[4/3] bg-zinc-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image || "https://placehold.co/640x480?text=Produto"} alt={name} className="h-full w-full object-cover" />
      </div>
      <CardHeader className="space-y-2">
        <CardTitle className="line-clamp-2 text-base">
          <Link href={`/p/${slug}`} className="hover:underline">
            {name}
          </Link>
        </CardTitle>
        <div className="flex items-center justify-between">
          <p className="text-lg font-bold text-zinc-900">{currency.format(price)}</p>
          <Badge variant="secondary">{avgRating.toFixed(1)} ?</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-zinc-600">Loja: {storeName}</p>
      </CardContent>
    </Card>
  );
}

