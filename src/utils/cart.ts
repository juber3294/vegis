import type { CartItem, Product } from '../types/store';

export function cartLines(items: CartItem[], products: Product[]) {
  return items
    .map((item) => {
      const product = products.find((entry) => entry.id === item.productId);
      const variant = product?.variants.find((entry) => entry.weight === item.variantWeight);
      if (!product || !variant) return null;
      return { item, product, variant, lineTotal: variant.price * item.quantity };
    })
    .filter(Boolean) as Array<{
    item: CartItem;
    product: Product;
    variant: Product['variants'][number];
    lineTotal: number;
  }>;
}

export function orderTotals(items: CartItem[], products: Product[], coupon?: string) {
  const subtotal = cartLines(items, products).reduce((sum, line) => sum + line.lineTotal, 0);
  const delivery = subtotal > 499 || subtotal === 0 ? 0 : 39;
  const discount = coupon === 'FRESH10' ? Math.round(subtotal * 0.1) : 0;
  return { subtotal, delivery, discount, total: Math.max(0, subtotal + delivery - discount) };
}
