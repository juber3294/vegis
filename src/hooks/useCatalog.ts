import { useQuery } from '@tanstack/react-query';
import { getCategories, getProduct, getProducts, type ProductQuery } from '../services/catalogApi';

export function useProductsQuery(query: ProductQuery = {}) {
  return useQuery({
    queryKey: ['products', query],
    queryFn: () => getProducts(query),
  });
}

export function useProductQuery(slug: string | undefined) {
  return useQuery({
    queryKey: ['product', slug],
    queryFn: () => getProduct(slug as string),
    enabled: Boolean(slug),
  });
}

export function useCategoriesQuery() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  });
}
