import { httpClient } from './httpClient';
import type { Category, Product } from '../types/store';

export interface ProductQuery {
  category?: string;
  organic?: boolean;
  seasonal?: boolean;
  available?: boolean;
  sort?: 'popular' | 'price-low' | 'price-high' | 'discount';
  page?: number;
  pageSize?: number;
}

export interface ProductListMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export async function getProducts(query: ProductQuery = {}) {
  const { data } = await httpClient.get<{ data: Product[]; meta: ProductListMeta }>('/products', { params: query });
  return data;
}

export async function getProduct(slug: string) {
  const { data } = await httpClient.get<{ data: Product }>(`/products/${slug}`);
  return data.data;
}

export async function getCategories() {
  const { data } = await httpClient.get<{ data: Category[] }>('/categories');
  return data.data;
}
