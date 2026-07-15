import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Truck, BadgePercent, ShieldCheck, Sprout } from 'lucide-react';
import { banners } from '../data/catalog';
import { categoryIcons } from '../data/categoryIcons';
import { ProductCard } from '../components/ProductCard';
import { SectionHeader } from '../components/SectionHeader';
import { useCategoriesQuery, useProductsQuery } from '../hooks/useCatalog';

export function Home() {
  const { data: categories = [] } = useCategoriesQuery();
  const { data: productList } = useProductsQuery({ pageSize: 100 });
  const products = productList?.data ?? [];
  const fresh = products.filter((product) => product.freshArrival);

  return (
    <>
      <section className="hero" style={{ backgroundImage: `linear-gradient(90deg, rgba(11, 54, 35, .78), rgba(11, 54, 35, .28)), url(${banners[0].image})` }}>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }}>
          <span className="hero-kicker">Today's Deals</span>
          <h1>Fresh Vegetables</h1>
          <p>Clean, seasonal produce sourced from farms and delivered to your kitchen with smart pricing.</p>
          <Link to="/category?deal=today" className="hero-button">Shop Now</Link>
        </motion.div>
      </section>

      <section className="content-band">
        <SectionHeader eyebrow="Shop by need" title="Categories" />
        <div className="category-grid">
          {categories.map((category) => (
            <Link className="category-tile" to={`/category?category=${category.key}`} key={category.key}>
              <span>{categoryIcons[category.key]}</span>
              <strong>{category.name}</strong>
              <small>{category.count} items</small>
            </Link>
          ))}
        </div>
      </section>

      <section className="content-band">
        <SectionHeader eyebrow="Popular" title="Best selling vegetables" action={<Link to="/category">View all</Link>} />
        <div className="product-grid">
          {products.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </section>

      <section className="split-band">
        <div>
          <SectionHeader eyebrow="Fresh arrival" title="Picked today" />
          <div className="product-grid compact">
            {fresh.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        </div>
        <aside className="farmer-panel">
          <img src={banners[1].image} alt="Fresh organic vegetable basket" loading="lazy" />
          <div>
            <span>Direct From Farm</span>
            <h2>Partner farms pack every morning batch with traceable lots.</h2>
            <p>Organic labels, stock checks and fair pricing help customers buy with confidence.</p>
          </div>
        </aside>
      </section>

      <section className="why-grid">
        {[
          [Sprout, 'Farm Fresh', 'Daily sourced lots'],
          [Truck, 'Fast Delivery', '2-4 hour slots'],
          [BadgePercent, 'Best Price', 'Market linked deals'],
          [ShieldCheck, '100% Quality', 'Sorted and packed'],
        ].map(([Icon, title, text]) => (
          <div className="why-card" key={String(title)}>
            <Icon size={26} />
            <strong>{title as string}</strong>
            <span>{text as string}</span>
          </div>
        ))}
      </section>

      <section className="testimonials">
        <SectionHeader eyebrow="Customers" title="Loved by daily kitchens" />
        <div className="quote-grid">
          <blockquote>Freshness is consistent and the checkout is quick. The weight options are perfect for weekly planning.</blockquote>
          <blockquote>Organic items arrive clean, packed well and priced better than my local premium store.</blockquote>
          <blockquote>The admin stock view makes it easy for our team to manage daily vegetable inventory.</blockquote>
        </div>
      </section>
    </>
  );
}
