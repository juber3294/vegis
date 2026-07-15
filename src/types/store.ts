export type CategoryKey = 'leafy' | 'root' | 'fruit' | 'potato' | 'onion' | 'garlic' | 'seasonal' | 'organic';

export interface Category {
  key: CategoryKey;
  name: string;
  count: number;
}

export interface ProductVariant {
  weight: string;
  price: number;
  oldPrice?: number;
  stock: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: CategoryKey;
  image: string;
  gallery: string[];
  rating: number;
  reviews: number;
  organic: boolean;
  seasonal: boolean;
  freshArrival: boolean;
  discount: number;
  variants: ProductVariant[];
  description: string;
  nutrition: string[];
  benefits: string[];
  delivery: string;
}

export interface CartItem {
  productId: string;
  variantWeight: string;
  quantity: number;
}
