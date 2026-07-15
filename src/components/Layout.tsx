import { useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Heart, Menu, Search, ShoppingCart, UserRound } from 'lucide-react';
import { pruneInvalidItems } from '../app/store';
import { bootstrapAuth } from '../app/authSlice';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { useCategoriesQuery, useProductsQuery } from '../hooks/useCatalog';
import { categoryIcons } from '../data/categoryIcons';

export function Layout() {
  const location = useLocation();
  const dispatch = useAppDispatch();
  const cartCount = useAppSelector((state) => state.cart.items.reduce((sum, item) => sum + item.quantity, 0));
  const wishlistCount = useAppSelector((state) => state.wishlist.length);
  const authUser = useAppSelector((state) => state.auth.user);
  const { data: categories = [] } = useCategoriesQuery();
  const { data: productList } = useProductsQuery({ pageSize: 100 });

  useEffect(() => {
    dispatch(bootstrapAuth());
  }, [dispatch]);

  useEffect(() => {
    if (!productList) return;
    const validKeys = productList.data.flatMap((product) =>
      product.variants.map((variant) => ({ productId: product.id, variantWeight: variant.weight })),
    );
    dispatch(pruneInvalidItems(validKeys));
  }, [dispatch, productList]);

  if (location.pathname.startsWith('/admin')) {
    return <Outlet />;
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <Link to="/" className="brand" aria-label="Vegis home">
          <span className="brand-mark">V</span>
          <span>Vegis</span>
        </Link>
        <label className="search-box">
          <Search size={18} />
          <input placeholder="Search vegetables, offers, organic" />
        </label>
        <nav className="main-nav">
          <NavLink to="/category">Categories</NavLink>
          <NavLink to="/category?deal=today">Offers</NavLink>
          <NavLink to="/dashboard">{authUser ? authUser.name.split(' ')[0] : 'Login'}</NavLink>
        </nav>
        <div className="header-actions">
          <Link to="/dashboard" className="icon-button" aria-label="Profile">
            <UserRound size={20} />
          </Link>
          <Link to="/dashboard#wishlist" className="icon-button with-count" aria-label="Wishlist">
            <Heart size={20} />
            {wishlistCount > 0 && <span>{wishlistCount}</span>}
          </Link>
          <Link to="/cart" className="icon-button with-count" aria-label="Cart">
            <ShoppingCart size={20} />
            {cartCount > 0 && <span>{cartCount}</span>}
          </Link>
          <button className="icon-button mobile-only" aria-label="Menu">
            <Menu size={20} />
          </button>
        </div>
        <div className="mega-menu">
          {categories.map((category) => (
            <Link key={category.key} to={`/category?category=${category.key}`}>
              <span>{categoryIcons[category.key]}</span>
              {category.name}
            </Link>
          ))}
        </div>
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="site-footer">
        <div>
          <strong>Vegis</strong>
          <p>Farm fresh vegetables, honest pricing and fast local delivery.</p>
        </div>
        <div>
          <strong>Shop</strong>
          <Link to="/category">Categories</Link>
          <Link to="/cart">Cart</Link>
          <Link to="/checkout">Checkout</Link>
        </div>
        <div>
          <strong>Company</strong>
          <Link to="/dashboard">Profile</Link>
          <Link to="/admin">Admin</Link>
          <span>support@vegis.local</span>
        </div>
      </footer>
    </div>
  );
}
