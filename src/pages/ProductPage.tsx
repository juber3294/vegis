import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Heart, ShoppingBag, ShoppingCart, Star } from 'lucide-react';
import { addToCart, toggleWishlist } from '../app/store';
import { ProductCard } from '../components/ProductCard';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { useProductQuery, useProductsQuery } from '../hooks/useCatalog';

export function ProductPage() {
  const { slug } = useParams();
  const { data: product, isLoading } = useProductQuery(slug);
  const { data: productList } = useProductsQuery({ pageSize: 100 });
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedWeight, setSelectedWeight] = useState<string | null>(null);
  const dispatch = useAppDispatch();
  const wished = useAppSelector((state) => (product ? state.wishlist.includes(product.id) : false));

  const related = useMemo(() => {
    if (!product || !productList) return [];
    return productList.data.filter((entry) => entry.category === product.category && entry.id !== product.id);
  }, [product, productList]);

  if (isLoading) {
    return (
      <section className="product-page">
        <p>Loading product...</p>
      </section>
    );
  }

  if (!product) {
    return (
      <section className="product-page">
        <p>Product not found.</p>
        <Link className="primary-button" to="/category">Back to shop</Link>
      </section>
    );
  }

  const image = selectedImage ?? product.image;
  const weight = selectedWeight ?? product.variants[0].weight;
  const variant = product.variants.find((entry) => entry.weight === weight) ?? product.variants[0];
  const fallbackRelated = (productList?.data ?? []).slice(0, 3);

  return (
    <section className="product-page">
      <div className="gallery">
        <img className="main-image" src={image} alt={product.name} />
        <div className="thumbs">
          {product.gallery.map((entry) => (
            <button key={entry} onClick={() => setSelectedImage(entry)} className={entry === image ? 'selected' : ''}>
              <img src={entry} alt="" />
            </button>
          ))}
        </div>
      </div>
      <div className="product-detail">
        <span className="stock">{variant.stock > 0 ? 'In stock' : 'Out of stock'}</span>
        <h1>{product.name}</h1>
        <div className="rating">
          <Star size={16} fill="currentColor" />
          {product.rating} <small>{product.reviews} reviews</small>
        </div>
        <div className="detail-price">
          <strong>₹{variant.price}</strong>
          {variant.oldPrice && <span>₹{variant.oldPrice}</span>}
          <em>{product.discount}% off</em>
        </div>
        <label>
          Weight
          <select value={weight} onChange={(event) => setSelectedWeight(event.target.value)}>
            {product.variants.map((entry) => <option key={entry.weight}>{entry.weight}</option>)}
          </select>
        </label>
        <p>{product.description}</p>
        <div className="pill-row">
          {product.nutrition.map((entry) => <span key={entry}>{entry}</span>)}
        </div>
        <div className="detail-actions">
          <button className="primary-button" onClick={() => dispatch(addToCart({ productId: product.id, variantWeight: weight, quantity: 1 }))}>
            <ShoppingCart size={18} /> Add Cart
          </button>
          <Link className="secondary-button" to="/checkout"><ShoppingBag size={18} /> Buy Now</Link>
          <button className={`icon-button ${wished ? 'active' : ''}`} onClick={() => dispatch(toggleWishlist(product.id))} aria-label="Wishlist">
            <Heart size={19} />
          </button>
        </div>
        <div className="delivery-box">
          <strong>Delivery</strong>
          <span>{product.delivery}</span>
        </div>
      </div>
      <div className="detail-tabs">
        <div>
          <h2>Description</h2>
          <p>{product.description}</p>
        </div>
        <div>
          <h2>Benefits</h2>
          {product.benefits.map((entry) => <span key={entry}>{entry}</span>)}
        </div>
        <div>
          <h2>Reviews</h2>
          <p>Customers rate this product {product.rating}/5 for freshness, packing and value.</p>
        </div>
      </div>
      <section className="related-products">
        <h2>Related Products</h2>
        <div className="product-grid compact">
          {(related.length ? related : fallbackRelated).map((entry) => <ProductCard product={entry} key={entry.id} />)}
        </div>
      </section>
    </section>
  );
}
