import { useMemo, useState } from 'react';
import { Eye, Heart, Scale, ShoppingCart, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { addToCart, toggleWishlist } from '../app/store';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import type { Product } from '../types/store';

export function ProductCard({ product }: { product: Product }) {
  const dispatch = useAppDispatch();
  const wished = useAppSelector((state) => state.wishlist.includes(product.id));
  const [weight, setWeight] = useState(product.variants[0].weight);
  const [added, setAdded] = useState(false);
  const variant = useMemo(
    () => product.variants.find((entry) => entry.weight === weight) ?? product.variants[0],
    [product.variants, weight],
  );

  const handleAdd = () => {
    dispatch(addToCart({ productId: product.id, variantWeight: variant.weight, quantity: 1 }));
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1000);
  };

  return (
    <article className="product-card">
      <Link className="product-media" to={`/product/${product.slug}`}>
        <img src={product.image} alt={product.name} loading="lazy" />
        {product.organic && <span className="badge organic">Organic</span>}
        {product.discount > 0 && <span className="badge discount">{product.discount}% off</span>}
      </Link>
      <div className="product-body">
        <div className="rating">
          <Star size={15} fill="currentColor" />
          <span>{product.rating}</span>
          <small>({product.reviews})</small>
        </div>
        <Link to={`/product/${product.slug}`} className="product-name">
          {product.name}
        </Link>
        <select className="weight-select" value={weight} onChange={(event) => setWeight(event.target.value)} aria-label={`Select ${product.name} weight`}>
          {product.variants.map((entry) => (
            <option key={entry.weight}>{entry.weight}</option>
          ))}
        </select>
        <div className="price-row">
          <strong>₹{variant.price}</strong>
          {variant.oldPrice && <span>₹{variant.oldPrice}</span>}
        </div>
        <div className="card-actions">
          <button
            className={`primary-button ${added ? 'added' : ''}`}
            onClick={handleAdd}
          >
            <ShoppingCart size={17} />
            {added ? 'Added' : 'Add'}
          </button>
          <button className={`icon-button ${wished ? 'active' : ''}`} onClick={() => dispatch(toggleWishlist(product.id))} aria-label="Wishlist">
            <Heart size={18} />
          </button>
          <Link className="icon-button hover-tool" to={`/product/${product.slug}`} aria-label="Quick view">
            <Eye size={18} />
          </Link>
          <button className="icon-button hover-tool" aria-label="Compare">
            <Scale size={18} />
          </button>
        </div>
      </div>
    </article>
  );
}
