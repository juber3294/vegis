import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { useCategoriesQuery, useProductsQuery } from '../hooks/useCatalog';
import type { ProductQuery } from '../services/catalogApi';
import type { CategoryKey } from '../types/store';

export function CategoryPage() {
  const [params] = useSearchParams();
  const [category, setCategory] = useState<CategoryKey | 'all'>((params.get('category') as CategoryKey) || 'all');
  const [organic, setOrganic] = useState(false);
  const [available, setAvailable] = useState(true);
  const [sort, setSort] = useState<ProductQuery['sort']>('popular');

  const { data: categories = [] } = useCategoriesQuery();
  const { data: productList } = useProductsQuery({
    category: category === 'all' ? undefined : category,
    organic: organic || undefined,
    available: available || undefined,
    sort,
    pageSize: 100,
  });
  const visible = productList?.data ?? [];

  return (
    <section className="catalog-page">
      <aside className="filters">
        <h2>Filters</h2>
        <label>
          Category
          <select value={category} onChange={(event) => setCategory(event.target.value as CategoryKey | 'all')}>
            <option value="all">All</option>
            {categories.map((entry) => <option key={entry.key} value={entry.key}>{entry.name}</option>)}
          </select>
        </label>
        <label>
          Price
          <input type="range" min="20" max="250" defaultValue="120" />
        </label>
        <label className="check-row">
          <input type="checkbox" checked={available} onChange={(event) => setAvailable(event.target.checked)} />
          Availability
        </label>
        <label className="check-row">
          <input type="checkbox" checked={organic} onChange={(event) => setOrganic(event.target.checked)} />
          Organic
        </label>
        <label className="check-row">
          <input type="checkbox" />
          Season
        </label>
      </aside>
      <div className="catalog-results">
        <div className="catalog-toolbar">
          <div>
            <span>{visible.length} products</span>
            <h1>Vegetables</h1>
          </div>
          <select value={sort} onChange={(event) => setSort(event.target.value as ProductQuery['sort'])}>
            <option value="popular">Popular</option>
            <option value="price-low">Price low to high</option>
            <option value="discount">Best discount</option>
          </select>
        </div>
        <div className="product-grid">
          {visible.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
        <div className="pagination">
          <button>1</button>
          <button>2</button>
          <button>3</button>
        </div>
      </div>
    </section>
  );
}
