import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Breadcrumbs from '../common/Breadcrumbs';
import Button from '../components/Button';
import LoadingScreen from '../common/LoadingScreen';
import { GridSkeleton } from '../common/Skeletons';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { getCategories } from '../services/categoryService';
import { getProducts } from '../services/productService';
import { getMyOrders } from '../services/orderService';
import { formatPrice } from '../utils/formatPrice';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../common/ToastProvider';
import { isWishlisted, toggleWishlist } from '../utils/storage';

const PLACEHOLDER_IMAGE = 'https://placehold.co/900x600/f8fafc/1f2937?text=Shape+Preview';

function formatPerUnit(price) {
  const value = Number(price || 0);
  if (!Number.isFinite(value) || value <= 0) return 'Per-unit pricing at checkout';
  const perUnit = (value / 100).toFixed(2);
  return `₹${perUnit} each / 100 units`;
}

export default function CategoryLanding() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { user, isAuthenticated } = useAuth();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reorderOpen, setReorderOpen] = useState(false);
  const [orderLoading, setOrderLoading] = useState(false);

  useDocumentTitle(slug ? `${slug.replace(/-/g, ' ')} | VistaPrint` : 'Category');

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const [categoryResponse, productResponse] = await Promise.all([getCategories(), getProducts({ category: slug })]);
        if (!active) return;
        setCategories(categoryResponse.categories || []);
        setProducts(productResponse.products || []);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [slug]);

  const category = useMemo(() => categories.find((item) => item.slug === slug), [categories, slug]);

  const shapeCards = useMemo(() => {
    const map = new Map();

    products.forEach((product) => {
      const variants = product.variants || [];

      if (variants.length) {
        variants.forEach((variant) => {
          if (!variant?.label) return;
          if (!map.has(variant.label)) {
            map.set(variant.label, {
              label: variant.label,
              image: product.thumbnail || product.imageUrl || PLACEHOLDER_IMAGE,
              price: Number(product.basePrice || 0) + Number(variant.priceDelta || 0),
              productId: product.id,
            });
          }
        });
        return;
      }

      if (product.title && !map.has(product.title)) {
        map.set(product.title, {
          label: product.title,
          image: product.thumbnail || product.imageUrl || PLACEHOLDER_IMAGE,
          price: Number(product.basePrice || 0),
          productId: product.id,
        });
      }
    });

    return Array.from(map.values());
  }, [products]);

  const filteredOrders = useMemo(() => {
    if (!slug) return [];
    return orders.filter((order) => (order.product?.category?.slug || order.product?.category) === slug);
  }, [orders, slug]);

  async function handleReorderClick() {
    if (!isAuthenticated) {
      toast.push('Login to reorder from your past purchases.', 'warning');
      navigate('/login');
      return;
    }

    setReorderOpen((current) => !current);
    if (orders.length) return;

    setOrderLoading(true);
    try {
      const data = await getMyOrders();
      setOrders(data.orders || []);
    } catch {
      toast.push('Unable to load past orders right now.', 'error');
    } finally {
      setOrderLoading(false);
    }
  }

  function handleWishlist(event, productId) {
    event.preventDefault();
    event.stopPropagation();

    if (!productId) {
      toast.push('This shape does not have a product yet.', 'warning');
      return;
    }

    if (!isAuthenticated) {
      toast.push('Login to save this product to your wishlist.', 'warning');
      return;
    }

    const wishlisted = isWishlisted(productId, user?.id);
    toggleWishlist(productId, user?.id);
    toast.push(wishlisted ? 'Removed from wishlist.' : 'Added to wishlist.', 'success');
  }

  const heroProduct = products[0];

  return (
    <div className="space-y-10">
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Breadcrumbs from '../common/Breadcrumbs';
import Button from '../components/Button';
import LoadingScreen from '../common/LoadingScreen';
import { GridSkeleton } from '../common/Skeletons';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { getCategories } from '../services/categoryService';
import { getProducts } from '../services/productService';
import { getMyOrders } from '../services/orderService';
import { formatPrice } from '../utils/formatPrice';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../common/ToastProvider';
import { isWishlisted, toggleWishlist } from '../utils/storage';

const PLACEHOLDER_IMAGE = 'https://placehold.co/900x600/f8fafc/1f2937?text=Shape+Preview';

function formatPerUnit(price) {
  const value = Number(price || 0);
  if (!Number.isFinite(value) || value <= 0) return 'Per-unit pricing at checkout';
  const perUnit = (value / 100).toFixed(2);
  return `₹${perUnit} each / 100 units`;
}

export default function CategoryLanding() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { user, isAuthenticated } = useAuth();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reorderOpen, setReorderOpen] = useState(false);
  const [orderLoading, setOrderLoading] = useState(false);

  useDocumentTitle(slug ? `${slug.replace(/-/g, ' ')} | VistaPrint` : 'Category');

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const [categoryResponse, productResponse] = await Promise.all([getCategories(), getProducts({ category: slug })]);
        if (!active) return;
        setCategories(categoryResponse.categories || []);
        setProducts(productResponse.products || []);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [slug]);

  const category = useMemo(() => categories.find((item) => item.slug === slug), [categories, slug]);

  const shapeCards = useMemo(() => {
    const map = new Map();

    products.forEach((product) => {
      const variants = product.variants || [];

      if (variants.length) {
        variants.forEach((variant) => {
          if (!variant?.label) return;
          if (!map.has(variant.label)) {
            map.set(variant.label, {
              label: variant.label,
              image: product.thumbnail || product.imageUrl || PLACEHOLDER_IMAGE,
              price: Number(product.basePrice || 0) + Number(variant.priceDelta || 0),
              productId: product.id,
            });
          }
        });
        return;
      }

      if (product.title && !map.has(product.title)) {
        map.set(product.title, {
          label: product.title,
          image: product.thumbnail || product.imageUrl || PLACEHOLDER_IMAGE,
          price: Number(product.basePrice || 0),
          productId: product.id,
        });
      }
    });

    return Array.from(map.values());
  }, [products]);

  const filteredOrders = useMemo(() => {
    if (!slug) return [];
    return orders.filter((order) => (order.product?.category?.slug || order.product?.category) === slug);
  }, [orders, slug]);

  async function handleReorderClick() {
    if (!isAuthenticated) {
      toast.push('Login to reorder from your past purchases.', 'warning');
      navigate('/login');
      return;
    }

    setReorderOpen((current) => !current);
    if (orders.length) return;

    setOrderLoading(true);
    try {
      const data = await getMyOrders();
      setOrders(data.orders || []);
    } catch {
      toast.push('Unable to load past orders right now.', 'error');
    } finally {
      setOrderLoading(false);
    }
  }

  function handleWishlist(event, productId) {
    event.preventDefault();
    event.stopPropagation();

    if (!productId) {
      toast.push('This shape does not have a product yet.', 'warning');
      return;
    }

    if (!isAuthenticated) {
      toast.push('Login to save this product to your wishlist.', 'warning');
      return;
    }

    const wishlisted = isWishlisted(productId, user?.id);
    toggleWishlist(productId, user?.id);
    toast.push(wishlisted ? 'Removed from wishlist.' : 'Added to wishlist.', 'success');
  }

  const heroProduct = products[0];

  return (
    <div className="space-y-10">
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: category?.name || slug?.replace(/-/g, ' ') || 'Category' },
        ]}
      />

      <section className="bg-[#293848] rounded-[24px] px-6 py-12 sm:px-12 sm:py-16 shadow-lg overflow-hidden relative">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] items-center relative z-10">
          <div className="text-white">
            <h1 className="text-4xl sm:text-5xl font-semibold mb-4">
              {category?.name || slug?.replace(/-/g, ' ') || 'Visiting Cards'}
            </h1>
            <p className="text-lg leading-7 mb-8 text-slate-200">
              Design and print professional {category?.name?.toLowerCase() || 'visiting cards'} with high-definition printing capturing rich colors on premium quality paper.
            </p>

            <div className="flex flex-wrap gap-4">
              <Button
                onClick={() => document.getElementById('shape-grid')?.scrollIntoView({ behavior: 'smooth' })}
                className="bg-white text-slate-900 hover:bg-slate-100 font-semibold px-6 py-3 !rounded-md shadow-sm"
              >
                Browse templates
              </Button>
              <Button
                variant="ghost"
                className="border border-slate-300 text-white hover:bg-white/10 font-semibold px-6 py-3 !rounded-md"
                onClick={() => {
                  if (!heroProduct) {
                    toast.push('No products found for uploads yet.', 'warning');
                    return;
                  }
                  navigate(`/editor/${heroProduct.id}`, { state: { product: heroProduct, mode: 'upload' } });
                }}
              >
                Upload design
              </Button>
              <Button 
                variant="ghost" 
                className="border border-slate-300 text-white hover:bg-white/10 font-semibold px-6 py-3 !rounded-md" 
                onClick={handleReorderClick}
              >
                Reorder
              </Button>
            </div>
          </div>

          <div className="flex justify-end lg:justify-center group">
            <div className="relative w-full max-w-[320px] aspect-[4/3] rounded-[20px] overflow-hidden drop-shadow-[0_20px_40px_rgba(0,0,0,0.3)] bg-slate-100 flex items-center justify-center transform transition duration-500 hover:scale-105 hover:-rotate-2">
              <img
                src={`https://api.dicebear.com/7.x/shapes/svg?seed=${slug || 'cards'}`}
                alt={heroProduct?.title || 'Category preview'}
                className="w-48 h-48 opacity-80"
              />
            </div>
          </div>
        </div>
      </section>

      {reorderOpen ? (
        <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_12px_30px_rgba(15,23,42,0.05)]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-500">Reorder</p>
              <h2 className="mt-2 text-2xl font-semibold text-slate-950">Your past orders</h2>
            </div>
            <Button variant="secondary" onClick={() => setReorderOpen(false)}>
              Close
            </Button>
          </div>

          {orderLoading ? <LoadingScreen label="Loading orders" /> : null}

          {!orderLoading && filteredOrders.length ? (
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {filteredOrders.map((order) => (
                <div key={order.id} className="rounded-[24px] border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center gap-4">
                    <img
                      src={order.previewImage || order.product?.thumbnail || PLACEHOLDER_IMAGE}
                      alt={order.product?.title || 'Order'}
                      className="h-20 w-24 rounded-2xl object-cover"
                    />
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{order.product?.title || 'Product'}</p>
                      <p className="mt-1 text-xs text-slate-500">Qty {order.quantity}</p>
                      <p className="mt-1 text-xs text-slate-500">Order ID {order.id.slice(0, 8)}...</p>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      onClick={() =>
                        navigate(`/editor/${order.productId}`, {
                          state: { product: order.product, designId: order.designId || '' },
                        })
                      }
                    >
                      Reorder
                    </Button>
                    <Button as={Link} to={`/products/${order.productId}`} size="sm" variant="secondary">
                      View product
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          {!orderLoading && !filteredOrders.length ? (
            <div className="mt-6 rounded-[22px] border border-dashed border-slate-300 bg-white px-4 py-6 text-sm text-slate-600">
              No orders found for this category yet.
            </div>
          ) : null}
        </section>
      ) : null}

      <section id="shape-grid" className="space-y-6 pt-6">
        <div>
          <h2 className="text-[28px] font-bold text-slate-900 tracking-tight">Shop by shapes</h2>
          <p className="mt-2 text-[15px] text-slate-600">Select from various shapes & sizes.</p>
        </div>

        {loading ? <GridSkeleton count={6} /> : null}

        {!loading && !shapeCards.length ? (
          <div className="rounded-[26px] border border-dashed border-slate-300 bg-white px-6 py-10 text-sm text-slate-600">
            No shapes added yet. Sellers can add variants to populate this section.
          </div>
        ) : null}

        {!loading && shapeCards.length ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6">
            {shapeCards.map((shape) => (
              <Link
                key={shape.label}
                to={`/category/${slug}/shape/${encodeURIComponent(shape.label)}`}
                className="group flex flex-col"
              >
                <div className="relative aspect-square overflow-hidden rounded-[24px] bg-slate-50 border border-slate-200">
                  <img src={`https://api.dicebear.com/7.x/shapes/svg?seed=${shape.label}`} alt={shape.label} className="h-full w-full object-cover transition duration-500 group-hover:scale-105 opacity-80" />
                  <button
                    type="button"
                    aria-label="Save shape"
                    onClick={(event) => handleWishlist(event, shape.productId)}
                    className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-900 shadow-[0_2px_8px_rgba(0,0,0,0.08)] hover:bg-slate-50 transition"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path></svg>
                  </button>
                </div>
                <div className="pt-4 px-1">
                  <h3 className="text-[16px] font-semibold text-slate-900 group-hover:underline">{shape.label}</h3>
                  <p className="mt-1 text-[13px] text-slate-500 line-clamp-2 leading-relaxed">Same Day Delivery - Mumbai, Bengaluru & Hyderabad</p>
                  <div className="mt-2 flex items-center gap-1.5 text-[13px] text-slate-600">
                    <span className="text-[#e58a22] text-[15px]">★★★★<span className="opacity-40">★</span></span>
                    <span className="font-medium">4.6</span>
                    <span className="text-slate-400">(1244)</span>
                  </div>
                  <div className="mt-2">
                    <p className="text-[14px] text-slate-600">From <span className="font-semibold text-slate-900">{formatPrice(shape.price)}</span></p>
                    <p className="text-[12px] text-slate-400">{formatPerUnit(shape.price)}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : null}
      </section>

      <section className="space-y-6 pt-10 pb-16 border-t border-slate-100 mt-10">
        <div>
          <h2 className="text-[28px] font-bold text-slate-900 tracking-tight">Shop by papers & textures</h2>
          <p className="mt-2 text-[15px] text-slate-600">Most Popular</p>
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6">
          {[
            { name: 'Glossy', price: 200, rating: '4.7', reviews: 115 },
            { name: 'Matte', price: 200, rating: '4.5', reviews: 163 },
            { name: 'Non-Tearable', price: 370, rating: '4.4', reviews: 41 },
            { name: 'Spot UV', price: 590, rating: '4.2', reviews: 89 },
            { name: 'Raised Foil', price: 900, rating: '4.8', reviews: 20 },
            { name: 'Premium Plus Glossy', price: 290, rating: '4.3', reviews: 103 },
            { name: 'Magnetic', price: 840, rating: '3.9', reviews: 7 },
            { name: 'Transparent', price: 1500, rating: '3.7', reviews: 15 },
            { name: 'Bulk', price: 100, rating: '4.6', reviews: 520 },
            { name: 'Velvet Touch', price: 550, rating: '4.3', reviews: 120 },
            { name: 'Pearl', price: 530, rating: '4.5', reviews: 60 },
            { name: 'Kraft', price: 530, rating: '4.4', reviews: 80 },
          ].map((paper) => (
            <Link
              key={paper.name}
              to={`/category/${slug}/paper/${encodeURIComponent(paper.name)}`}
              className="group flex flex-col"
            >
              <div className="relative aspect-square overflow-hidden rounded-[24px] bg-slate-50 border border-slate-200">
                <img src={`https://api.dicebear.com/7.x/identicon/svg?seed=${paper.name}`} alt={paper.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105 opacity-80" />
                <button
                  type="button"
                  aria-label="Save paper"
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    toast.push('Added to wishlist.', 'success');
                  }}
                  className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-900 shadow-[0_2px_8px_rgba(0,0,0,0.08)] hover:bg-slate-50 transition"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path></svg>
                </button>
              </div>
              <div className="pt-4 px-1">
                <h3 className="text-[16px] font-semibold text-slate-900 group-hover:underline">{paper.name}</h3>
                {['Raised Foil', 'Premium Plus Glossy', 'Pearl', 'Kraft'].includes(paper.name) ? null : (
                  <p className="mt-1 text-[13px] text-slate-500 line-clamp-2 leading-relaxed">Same Day Delivery - Mumbai, Bengaluru & Hyderabad</p>
                )}
                <div className="mt-2 flex items-center gap-1.5 text-[13px] text-slate-600">
                  <span className="text-[#e58a22] text-[15px]">★★★★<span className="opacity-40">★</span></span>
                  <span className="font-medium">{paper.rating}</span>
                  <span className="text-slate-400">({paper.reviews})</span>
                </div>
                <div className="mt-2">
                  <p className="text-[14px] text-slate-600">From <span className="font-semibold text-slate-900">₹{(paper.price).toFixed(2)}</span></p>
                  <p className="text-[12px] text-slate-400">₹{(paper.price / 100).toFixed(2)} each / 100 units</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
