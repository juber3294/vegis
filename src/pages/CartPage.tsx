import { Link } from 'react-router-dom';
import { ArrowLeft, Minus, Plus, ShieldCheck, Trash2, Truck } from 'lucide-react';
import { applyCoupon, removeItem, updateQuantity } from '../app/store';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { useProductsQuery } from '../hooks/useCatalog';
import { cartLines, orderTotals } from '../utils/cart';

export function CartPage() {
  const dispatch = useAppDispatch();
  const cart = useAppSelector((state) => state.cart);
  const { data: productList } = useProductsQuery({ pageSize: 100 });
  const products = productList?.data ?? [];
  const lines = cartLines(cart.items, products);
  const totals = orderTotals(cart.items, products, cart.coupon);

  return (
    <section className="cart-page">
      <div className="cart-list">
        <div className="cart-heading">
          <div>
            <span>Shopping cart</span>
            <h1>Cart</h1>
          </div>
          <Link to="/category" className="secondary-button"><ArrowLeft size={17} /> Continue Shopping</Link>
        </div>
        {lines.length === 0 && (
          <div className="empty-cart">
            <ShoppingBasketIcon />
            <h2>Your cart is empty</h2>
            <p>Add fresh vegetables or fruits and your cart will stay saved here.</p>
            <Link to="/category" className="primary-button">Shop Products</Link>
          </div>
        )}
        {lines.map(({ item, product, variant, lineTotal }) => (
          <article className="cart-line" key={`${product.id}-${variant.weight}`}>
            <img src={product.image} alt={product.name} />
            <div>
              <strong>{product.name}</strong>
              <span>{variant.weight}</span>
              <small>₹{variant.price}</small>
            </div>
            <div className="quantity-control">
              <button
                onClick={() =>
                  item.quantity <= 1 ? dispatch(removeItem(item)) : dispatch(updateQuantity({ ...item, quantity: item.quantity - 1 }))
                }
              >
                <Minus size={15} />
              </button>
              <span>{item.quantity}</span>
              <button onClick={() => dispatch(updateQuantity({ ...item, quantity: item.quantity + 1 }))}><Plus size={15} /></button>
            </div>
            <strong>₹{lineTotal}</strong>
            <button className="icon-button" onClick={() => dispatch(removeItem(item))} aria-label="Remove item"><Trash2 size={18} /></button>
          </article>
        ))}
      </div>
      <aside className="summary-box">
        <h2>Order Summary</h2>
        <label>
          Coupon
          <input placeholder="Try FRESH10" onBlur={(event) => dispatch(applyCoupon(event.target.value))} />
        </label>
        <div><span>Subtotal</span><strong>₹{totals.subtotal}</strong></div>
        <div><span>Delivery</span><strong>₹{totals.delivery}</strong></div>
        <div><span>Discount</span><strong>-₹{totals.discount}</strong></div>
        <div className="total"><span>Total</span><strong>₹{totals.total}</strong></div>
        {lines.length > 0 ? <Link className="primary-button wide" to="/checkout">Checkout</Link> : <button className="primary-button wide" disabled>Checkout</button>}
        <div className="cart-promises">
          <span><Truck size={16} /> 2-4 hour delivery</span>
          <span><ShieldCheck size={16} /> Quality checked produce</span>
        </div>
      </aside>
    </section>
  );
}

function ShoppingBasketIcon() {
  return (
    <svg viewBox="0 0 64 64" role="img" aria-label="Empty cart" className="empty-cart-icon">
      <path d="M18 25h28l-4 25H22L18 25Z" fill="#edf6e8" stroke="#138a42" strokeWidth="3" />
      <path d="M24 25c0-8 3-13 8-13s8 5 8 13" fill="none" stroke="#138a42" strokeWidth="3" strokeLinecap="round" />
      <path d="M27 35h10M26 42h12" stroke="#d9480f" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
