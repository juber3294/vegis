import type { Category, Product, ProductImage, ProductVariant, Inventory } from '@prisma/client';

type FullProduct = Product & {
  category: Category;
  images: ProductImage[];
  variants: (ProductVariant & { inventory: Inventory | null })[];
};

export function discountPercent(price: number, oldPrice?: number | null): number {
  if (!oldPrice || oldPrice <= price) return 0;
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}

export function toApiProduct(product: FullProduct) {
  const images = [...product.images].sort((a, b) => a.sortOrder - b.sortOrder);
  const variants = product.variants.map((variant) => ({
    weight: variant.weight,
    price: Number(variant.price),
    oldPrice: variant.oldPrice ? Number(variant.oldPrice) : undefined,
    stock: variant.inventory?.stock ?? 0,
  }));
  const primaryVariant = variants[0];

  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    category: product.category.slug,
    image: images[0]?.url ?? '',
    gallery: images.map((image) => image.url),
    rating: Number(product.rating),
    reviews: product.reviewsCount,
    organic: product.organic,
    seasonal: product.seasonal,
    freshArrival: product.freshArrival,
    discount: primaryVariant ? discountPercent(primaryVariant.price, primaryVariant.oldPrice) : 0,
    variants,
    description: product.description,
    nutrition: product.nutrition as string[],
    benefits: product.benefits as string[],
    delivery: product.delivery,
  };
}
