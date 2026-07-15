import { useMemo, useState } from 'react';
import {
  BadgePercent,
  BarChart3,
  Bell,
  Boxes,
  ChevronRight,
  Image,
  LayoutDashboard,
  PackageCheck,
  Pencil,
  Plus,
  Save,
  Search,
  Settings,
  Tags,
  Trash2,
  Truck,
  Users,
} from 'lucide-react';
import { categories, products as catalogProducts } from '../data/catalog';
import type { CategoryKey, Product } from '../types/store';

type AdminTab = 'dashboard' | 'products' | 'categories' | 'inventory' | 'orders' | 'banners' | 'coupons' | 'reports';

interface AdminProduct {
  id: string;
  name: string;
  sku: string;
  category: CategoryKey;
  price: number;
  oldPrice: number;
  stock: number;
  status: 'Active' | 'Draft' | 'Disabled';
  organic: boolean;
  featured: boolean;
}

interface AdminCategory {
  id: string;
  name: string;
  slug: CategoryKey;
  parent: string;
  sortOrder: number;
  status: 'Visible' | 'Hidden';
  productCount: number;
}

const productSeed: AdminProduct[] = catalogProducts.map((product) => ({
  id: product.id,
  name: product.name,
  sku: `VEG-${product.id.toUpperCase()}`,
  category: product.category,
  price: product.variants[0].price,
  oldPrice: product.variants[0].oldPrice ?? product.variants[0].price,
  stock: product.variants.reduce((sum, variant) => sum + variant.stock, 0),
  status: 'Active',
  organic: product.organic,
  featured: product.freshArrival,
}));

const categorySeed: AdminCategory[] = categories.map((category, index) => ({
  id: category.key,
  name: category.name,
  slug: category.key,
  parent: 'Root Catalog',
  sortOrder: index + 1,
  status: 'Visible',
  productCount: category.count,
}));

const emptyProduct: AdminProduct = {
  id: 'new',
  name: '',
  sku: '',
  category: 'leafy',
  price: 0,
  oldPrice: 0,
  stock: 0,
  status: 'Draft',
  organic: false,
  featured: false,
};

const emptyCategory: AdminCategory = {
  id: 'new-category',
  name: '',
  slug: 'leafy',
  parent: 'Root Catalog',
  sortOrder: 1,
  status: 'Visible',
  productCount: 0,
};

export function AdminPage() {
  const [tab, setTab] = useState<AdminTab>('products');
  const [products, setProducts] = useState(productSeed);
  const [adminCategories, setAdminCategories] = useState(categorySeed);
  const [selectedProduct, setSelectedProduct] = useState<AdminProduct>(productSeed[0]);
  const [selectedCategory, setSelectedCategory] = useState<AdminCategory>(categorySeed[0]);
  const [query, setQuery] = useState('');

  const filteredProducts = useMemo(
    () =>
      products.filter(
        (product) =>
          product.name.toLowerCase().includes(query.toLowerCase()) ||
          product.sku.toLowerCase().includes(query.toLowerCase()),
      ),
    [products, query],
  );

  const saveProduct = () => {
    setProducts((current) => {
      const id = selectedProduct.id === 'new' ? `p${current.length + 1}` : selectedProduct.id;
      const nextProduct = { ...selectedProduct, id, sku: selectedProduct.sku || `VEG-P${current.length + 1}` };
      return current.some((product) => product.id === selectedProduct.id)
        ? current.map((product) => (product.id === selectedProduct.id ? nextProduct : product))
        : [nextProduct, ...current];
    });
  };

  const saveCategory = () => {
    setAdminCategories((current) => {
      const id = selectedCategory.id === 'new-category' ? selectedCategory.slug : selectedCategory.id;
      const nextCategory = { ...selectedCategory, id };
      return current.some((category) => category.id === selectedCategory.id)
        ? current.map((category) => (category.id === selectedCategory.id ? nextCategory : category))
        : [nextCategory, ...current];
    });
  };

  return (
    <section className="admin-workspace">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span>V</span>
          <div>
            <strong>Vegis Admin</strong>
            <small>Catalog manager</small>
          </div>
        </div>
        {[
          ['dashboard', LayoutDashboard, 'Dashboard'],
          ['products', Boxes, 'Products'],
          ['categories', Tags, 'Categories'],
          ['inventory', Truck, 'Inventory'],
          ['orders', PackageCheck, 'Orders'],
          ['banners', Image, 'Banners'],
          ['coupons', BadgePercent, 'Coupons'],
          ['reports', BarChart3, 'Reports'],
        ].map(([key, Icon, label]) => (
          <button className={tab === key ? 'active' : ''} key={String(key)} onClick={() => setTab(key as AdminTab)}>
            <Icon size={18} />
            {label as string}
            <ChevronRight size={16} />
          </button>
        ))}
        <div className="admin-sidebar-footer">
          <button><Bell size={18} /> Notifications</button>
          <button><Settings size={18} /> Settings</button>
          <button><Users size={18} /> Roles</button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div>
            <span>Magento-style operations</span>
            <h1>Admin Management</h1>
          </div>
          <label className="admin-search">
            <Search size={18} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search SKU, product, category" />
          </label>
        </header>

        <div className="admin-kpis">
          <article><span>Total Sales</span><strong>₹58,240</strong><small>+12.4% today</small></article>
          <article><span>Orders</span><strong>42</strong><small>8 pending</small></article>
          <article><span>Products</span><strong>{products.length}</strong><small>{products.filter((product) => product.status === 'Active').length} active</small></article>
          <article><span>Low Stock</span><strong>{products.filter((product) => product.stock < 35).length}</strong><small>Needs refill</small></article>
        </div>

        {tab === 'products' && (
          <div className="admin-two-column">
            <section className="management-panel">
              <div className="panel-toolbar">
                <div>
                  <span>Catalog</span>
                  <h2>Products</h2>
                </div>
                <button className="primary-button" onClick={() => setSelectedProduct(emptyProduct)}><Plus size={17} /> Add Product</button>
              </div>
              <div className="admin-data-grid">
                <table>
                  <thead>
                    <tr><th><input type="checkbox" /></th><th>Name</th><th>SKU</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((product) => (
                      <tr key={product.id}>
                        <td><input type="checkbox" /></td>
                        <td><strong>{product.name}</strong><small>{product.organic ? 'Organic' : 'Regular'} {product.featured ? 'Featured' : ''}</small></td>
                        <td>{product.sku}</td>
                        <td>{product.category}</td>
                        <td>₹{product.price}</td>
                        <td><span className={product.stock < 35 ? 'status danger' : 'status'}>{product.stock}</span></td>
                        <td><span className="status">{product.status}</span></td>
                        <td>
                          <button className="icon-button" onClick={() => setSelectedProduct(product)} aria-label="Edit product"><Pencil size={16} /></button>
                          <button className="icon-button" onClick={() => setProducts((current) => current.filter((entry) => entry.id !== product.id))} aria-label="Delete product"><Trash2 size={16} /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
            <ProductEditor product={selectedProduct} onChange={setSelectedProduct} onSave={saveProduct} />
          </div>
        )}

        {tab === 'categories' && (
          <div className="admin-two-column">
            <section className="management-panel">
              <div className="panel-toolbar">
                <div>
                  <span>Catalog tree</span>
                  <h2>Categories</h2>
                </div>
                <button className="primary-button" onClick={() => setSelectedCategory(emptyCategory)}><Plus size={17} /> Add Category</button>
              </div>
              <div className="category-manager">
                {adminCategories.map((category) => (
                  <button key={category.id} className={selectedCategory.id === category.id ? 'selected' : ''} onClick={() => setSelectedCategory(category)}>
                    <span>{category.sortOrder}</span>
                    <strong>{category.name}</strong>
                    <small>{category.productCount} products</small>
                    <em>{category.status}</em>
                  </button>
                ))}
              </div>
            </section>
            <CategoryEditor category={selectedCategory} onChange={setSelectedCategory} onSave={saveCategory} />
          </div>
        )}

        {tab === 'inventory' && <InventoryPanel products={products} />}
        {tab === 'orders' && <OrdersPanel />}
        {tab === 'banners' && <SimpleManager title="Banner Management" fields={['Homepage hero', 'Organic essentials', 'Seasonal offer']} />}
        {tab === 'coupons' && <SimpleManager title="Coupon Rules" fields={['FRESH10 - 10% cart discount', 'ORGANIC15 - Organic category', 'FREESHIP499 - Free delivery']} />}
        {tab === 'reports' && <SimpleManager title="Reports" fields={['Sales by category', 'Top products', 'Inventory movement', 'Customer repeat rate']} />}
        {tab === 'dashboard' && <SimpleManager title="Dashboard Widgets" fields={['Revenue graph', 'Pending order queue', 'Low stock alerts', 'Best selling products']} />}
      </div>
    </section>
  );
}

function ProductEditor({ product, onChange, onSave }: { product: AdminProduct; onChange: (product: AdminProduct) => void; onSave: () => void }) {
  return (
    <aside className="editor-panel">
      <div className="panel-toolbar">
        <div><span>Product Information</span><h2>{product.id === 'new' ? 'New Product' : 'Edit Product'}</h2></div>
        <button className="primary-button" onClick={onSave}><Save size={17} /> Save</button>
      </div>
      <label>Name<input value={product.name} onChange={(event) => onChange({ ...product, name: event.target.value })} /></label>
      <label>SKU<input value={product.sku} onChange={(event) => onChange({ ...product, sku: event.target.value })} /></label>
      <div className="form-grid">
        <label>Category<select value={product.category} onChange={(event) => onChange({ ...product, category: event.target.value as CategoryKey })}>{categories.map((category) => <option key={category.key} value={category.key}>{category.name}</option>)}</select></label>
        <label>Status<select value={product.status} onChange={(event) => onChange({ ...product, status: event.target.value as AdminProduct['status'] })}><option>Active</option><option>Draft</option><option>Disabled</option></select></label>
      </div>
      <div className="form-grid">
        <label>Price<input type="number" value={product.price} onChange={(event) => onChange({ ...product, price: Number(event.target.value) })} /></label>
        <label>Old Price<input type="number" value={product.oldPrice} onChange={(event) => onChange({ ...product, oldPrice: Number(event.target.value) })} /></label>
      </div>
      <label>Stock Quantity<input type="number" value={product.stock} onChange={(event) => onChange({ ...product, stock: Number(event.target.value) })} /></label>
      <div className="toggle-grid">
        <label><input type="checkbox" checked={product.organic} onChange={(event) => onChange({ ...product, organic: event.target.checked })} /> Organic badge</label>
        <label><input type="checkbox" checked={product.featured} onChange={(event) => onChange({ ...product, featured: event.target.checked })} /> Fresh arrival</label>
      </div>
      <div className="editor-note">
        <strong>Next backend mapping</strong>
        <span>products, product_variant, inventory and product_images tables.</span>
      </div>
    </aside>
  );
}

function CategoryEditor({ category, onChange, onSave }: { category: AdminCategory; onChange: (category: AdminCategory) => void; onSave: () => void }) {
  return (
    <aside className="editor-panel">
      <div className="panel-toolbar">
        <div><span>Category Information</span><h2>{category.id === 'new-category' ? 'New Category' : 'Edit Category'}</h2></div>
        <button className="primary-button" onClick={onSave}><Save size={17} /> Save</button>
      </div>
      <label>Name<input value={category.name} onChange={(event) => onChange({ ...category, name: event.target.value })} /></label>
      <label>Slug<select value={category.slug} onChange={(event) => onChange({ ...category, slug: event.target.value as CategoryKey })}>{categories.map((entry) => <option key={entry.key} value={entry.key}>{entry.key}</option>)}</select></label>
      <label>Parent<input value={category.parent} onChange={(event) => onChange({ ...category, parent: event.target.value })} /></label>
      <div className="form-grid">
        <label>Sort Order<input type="number" value={category.sortOrder} onChange={(event) => onChange({ ...category, sortOrder: Number(event.target.value) })} /></label>
        <label>Status<select value={category.status} onChange={(event) => onChange({ ...category, status: event.target.value as AdminCategory['status'] })}><option>Visible</option><option>Hidden</option></select></label>
      </div>
      <div className="editor-note">
        <strong>Category tree ready</strong>
        <span>Can connect to categories and sub_categories tables with drag sort later.</span>
      </div>
    </aside>
  );
}

function InventoryPanel({ products }: { products: AdminProduct[] }) {
  return (
    <section className="management-panel">
      <div className="panel-toolbar"><div><span>Stock</span><h2>Inventory</h2></div><button className="secondary-button">Export CSV</button></div>
      <div className="admin-data-grid">
        <table>
          <thead><tr><th>SKU</th><th>Product</th><th>Available</th><th>Reserved</th><th>Threshold</th><th>Status</th></tr></thead>
          <tbody>{products.map((product) => <tr key={product.id}><td>{product.sku}</td><td>{product.name}</td><td>{product.stock}</td><td>{Math.floor(product.stock * 0.12)}</td><td>30</td><td><span className={product.stock < 35 ? 'status danger' : 'status'}>{product.stock < 35 ? 'Low Stock' : 'Healthy'}</span></td></tr>)}</tbody>
        </table>
      </div>
    </section>
  );
}

function OrdersPanel() {
  const orders = [
    ['ORD-1024', 'Aarav Patel', '₹842', 'Processing', 'Today 6 PM - 8 PM'],
    ['ORD-1025', 'Nisha Shah', '₹376', 'Packed', 'Tomorrow 8 AM - 10 AM'],
    ['ORD-1026', 'Kiran Mehta', '₹1,240', 'Delivered', 'Completed'],
  ];

  return (
    <section className="management-panel">
      <div className="panel-toolbar"><div><span>Sales</span><h2>Orders</h2></div><button className="secondary-button">Create Invoice</button></div>
      <div className="admin-data-grid">
        <table>
          <thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th><th>Delivery Slot</th><th>Action</th></tr></thead>
          <tbody>{orders.map((order) => <tr key={order[0]}><td>{order[0]}</td><td>{order[1]}</td><td>{order[2]}</td><td><span className="status">{order[3]}</span></td><td>{order[4]}</td><td><button className="secondary-button">View</button></td></tr>)}</tbody>
        </table>
      </div>
    </section>
  );
}

function SimpleManager({ title, fields }: { title: string; fields: string[] }) {
  return (
    <section className="management-panel">
      <div className="panel-toolbar"><div><span>Manage</span><h2>{title}</h2></div><button className="primary-button"><Plus size={17} /> Add New</button></div>
      <div className="simple-manager-grid">
        {fields.map((field) => <article key={field}><strong>{field}</strong><span>Editable admin module placeholder ready for API connection.</span><button className="secondary-button">Configure</button></article>)}
      </div>
    </section>
  );
}
