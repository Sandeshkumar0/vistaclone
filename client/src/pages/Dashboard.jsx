import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/Button';
import LoadingScreen from '../common/LoadingScreen';
import SectionHeading from '../common/SectionHeading';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { useAuth } from '../context/AuthContext';
import { getProducts } from '../services/productService';
import { formatPrice } from '../utils/formatPrice';
import { getRecentProductIds } from '../utils/storage';

export default function Dashboard() {
  useDocumentTitle('Dashboard');
  const { user } = useAuth();
  const [recentProducts, setRecentProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        const productsData = await getProducts();
        const recentIds = getRecentProductIds();
        const allProducts = productsData.products || [];
        const recent = recentIds
          .map((id) => allProducts.find((product) => product.id === id))
          .filter(Boolean);

        if (active) {
          setRecentProducts(recent);
        }
      } catch (dashboardError) {
        if (active) {
          setError(dashboardError.response?.data?.message || 'Failed to load dashboard.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <LoadingScreen label="Loading dashboard" />;
  }

  return (
    <div className="space-y-8">
      {error ? (
        <div className="rounded-[28px] border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      <SectionHeading
        eyebrow="Dashboard"
        title={`Welcome back, ${user?.name || 'Designer'}.`}
        description="Use this space to jump into products, continue recent work, and keep the workflow moving."
      />

      <section className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-[28px] border border-line bg-white/85 p-6 shadow-soft">
          <p className="text-sm font-semibold uppercase tracking-[0.26em] text-teal-700">Quick start</p>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {[
              {
                title: 'Browse Products',
                text: 'Open the catalog and choose a card, banner, or t-shirt.',
                to: '/products',
              },
              {
                title: 'Saved Designs',
                text: 'Jump to your saved design vault and continue editing.',
                to: '/saved-designs',
              },
              {
                title: 'Cart',
                text: 'Review selected items and move to checkout preparation.',
                to: '/cart',
              },
              {
                title: 'Orders',
                text: 'Track your placed orders and see live statuses.',
                to: '/orders',
              },
            ].map((item) => (
              <div key={item.title} className="rounded-3xl border border-line bg-paper p-5">
                <p className="text-base font-semibold text-slate-900">{item.title}</p>
                <p className="mt-2 text-sm leading-6 text-slate-600">{item.text}</p>
                <Button as={Link} to={item.to} variant="secondary" size="sm" className="mt-4">
                  Open
                </Button>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[28px] border border-line bg-white/85 p-6 shadow-soft">
          <p className="text-sm font-semibold uppercase tracking-[0.26em] text-teal-700">Account</p>
          <div className="mt-5 space-y-3 text-sm text-slate-700">
            <div className="flex items-center justify-between rounded-2xl bg-paper px-4 py-3">
              <span>Name</span>
              <span className="font-medium text-slate-900">{user?.name}</span>
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-paper px-4 py-3">
              <span>Email</span>
              <span className="font-medium text-slate-900">{user?.email}</span>
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-paper px-4 py-3">
              <span>Role</span>
              <span className="font-medium text-slate-900">{user?.role}</span>
            </div>
          </div>

          <p className="mt-4 text-sm leading-6 text-slate-500">
            TODO: seller, subseller, admin, inventory, and automation views can expand from here.
          </p>
        </div>
      </section>

      <section>
        <SectionHeading
          eyebrow="Recent products"
          title="Continue from your last opened items."
          description="These are stored locally for Week 1 and can later be moved to the database."
        />

        {recentProducts.length ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {recentProducts.map((product) => (
              <article key={product.id} className="rounded-[28px] border border-line bg-white/85 p-5 shadow-soft">
                <img
                  src={product.thumbnail || product.imageUrl}
                  alt={product.title || product.name}
                  className="h-40 w-full rounded-[22px] object-cover"
                />
                <div className="mt-4">
                  <p className="text-lg font-semibold text-slate-900">{product.title || product.name}</p>
                  <p className="mt-1 text-sm text-slate-600">{formatPrice(product.basePrice || product.price)}</p>
                </div>
                <Button as={Link} to={`/products/${product.id}`} variant="secondary" className="mt-4 w-full">
                  Open product
                </Button>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-[28px] border border-dashed border-line bg-white/70 p-6 text-sm text-slate-600">
            No recent products yet. Open a product to populate this section.
          </div>
        )}
      </section>
    </div>
  );
}
