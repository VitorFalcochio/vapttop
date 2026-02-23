import { prisma } from "@/lib/prisma";

type SearchParams = {
  query?: string;
  categorySlug?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: "relevance" | "price_asc" | "price_desc" | "top_rated";
};

export async function searchProducts(params: SearchParams) {
  const where = {
    active: true,
    ...(params.query
      ? {
          OR: [
            { name: { contains: params.query, mode: "insensitive" as const } },
            { description: { contains: params.query, mode: "insensitive" as const } },
          ],
        }
      : {}),
    ...(params.categorySlug ? { category: { slug: params.categorySlug } } : {}),
    ...(params.minPrice || params.maxPrice
      ? {
          price: {
            ...(params.minPrice ? { gte: params.minPrice } : {}),
            ...(params.maxPrice ? { lte: params.maxPrice } : {}),
          },
        }
      : {}),
  };

  const products = await prisma.product.findMany({
    where,
    include: {
      images: true,
      category: true,
      store: true,
      reviews: true,
      inventory: true,
    },
  });

  const enhanced = products.map((product) => {
    const avgRating = product.reviews.length
      ? product.reviews.reduce((acc, review) => acc + review.rating, 0) / product.reviews.length
      : 0;

    return { ...product, avgRating };
  });

  switch (params.sort) {
    case "price_asc":
      return enhanced.sort((a, b) => Number(a.price) - Number(b.price));
    case "price_desc":
      return enhanced.sort((a, b) => Number(b.price) - Number(a.price));
    case "top_rated":
      return enhanced.sort((a, b) => b.avgRating - a.avgRating);
    case "relevance":
    default:
      return enhanced.sort((a, b) => {
        const aScore = (a.name.toLowerCase().includes(params.query?.toLowerCase() ?? "") ? 2 : 0) + a.avgRating;
        const bScore = (b.name.toLowerCase().includes(params.query?.toLowerCase() ?? "") ? 2 : 0) + b.avgRating;
        return bScore - aScore;
      });
  }
}

export async function getTopSellers(limit = 5) {
  const stores = await prisma.store.findMany({
    where: { status: "APPROVED" },
    include: {
      reviews: true,
      orderItems: { include: { order: true } },
    },
    take: 30,
  });

  return stores
    .map((store) => {
      const ratingAvg = store.reviews.length
        ? store.reviews.reduce((acc, review) => acc + review.rating, 0) / store.reviews.length
        : 0;
      const paidSales = store.orderItems.filter((item) => item.order.status === "PAID").length;

      return {
        id: store.id,
        slug: store.slug,
        name: store.name,
        ratingAvg,
        paidSales,
        score: ratingAvg * 0.7 + paidSales * 0.3,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

