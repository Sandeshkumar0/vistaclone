import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/Button';
import LoadingScreen from '../common/LoadingScreen';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { getAdminStats } from '../services/adminService';
import { formatPrice } from '../utils/formatPrice';

function StatCard({ label, value, icon: Icon, trend }) {
  return (
    <div className="group overflow-hidden rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_12px_30px_rgba(15,23,42,0.05)] transition hover:shadow-[0_18px_45px_rgba(15,23,42,0.08)]">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-slate-400">{label}</p>
          <p className="mt-3 text-4xl font-bold tracking-tight text-slate-950">{value}</p>
          {trend ? (
            <p className={`mt-2 text-xs font-semibold ${trend.startsWith('+') ? 'text-emerald-600' : 'text-rose-600'}`}>
              {trend} from last week
            </p>
          ) : null}
        </div>
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-950 text-white shadow-xl transition group-hover:scale-110">
          {Icon}
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  useDocumentTitle('Admin Console');
  const [stats, setStats] = useState(null);
  const [recentProducts, setRecentProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadAdminData() {
      try {
        const data = await getAdminStats();
        if (active) {
          setStats(data.stats);
          setRecentProducts(data.recentProducts || []);
        }
      } catch (adminError) {
        if (active) {
          setError(adminError.response?.data?.message || 'Failed to connect to admin services.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAdminData();
    return () => { active = false; };
  }, []);

  if (loading) {
    return <LoadingScreen label="Waking up admin services" />;
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-slate-400">Platform Control</p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-950 md:text-5xl">Admin Console.</h1>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-slate-600">
            Real-time overview of your print-on-demand ecosystem, including user growth, design activity, and marketplace analytics.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button as={Link} to="/admin/products" size="lg" className="bg-[#006AFF] text-white hover:bg-[#0054d9]">
            Catalog Manager
          </Button>
          <Button variant="secondary" size="lg">Export Report</Button>
        </div>
      </div>

      {error ? (
        <div className="rounded-[28px] border border-rose-200 bg-rose-50 p-6 text-sm font-medium text-rose-700 shadow-sm">
          {error}
        </div>
      ) : null}

      {stats ? (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total Users" value={stats.users} trend="+12%" icon="👤" />
          <StatCard label="Categories" value={stats.categories} icon="📁" />
          <StatCard label="Products" value={stats.products} trend="+4" icon="🎁" />
          <StatCard label="Orders" value={stats.orders} trend="+22%" icon="📦" />
          <StatCard label="Active Carts" value={stats.carts} icon="🛒" />
          <StatCard label="Saved Designs" value={stats.designs} trend="+45" icon="🎨" />
        </div>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-[1fr_0.7fr]">
        <section className="space-y-6">
          <div className="flex items-end justify-between border-b border-slate-100 pb-4">
            <h2 className="text-2xl font-bold tracking-tight text-slate-950">Recent Catalog Activity</h2>
            <Link to="/admin/products" className="text-sm font-bold text-[#006AFF] hover:underline">See all products</Link>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {recentProducts.map((product) => (
              <article key={product.id} className="flex gap-4 rounded-[28px] border border-slate-200 bg-white p-4 shadow-sm transition hover:border-[#006AFF]/30">
                <img
                  src={product.thumbnail || product.imageUrl || 'https://placehold.co/400x400/f1f5f9/334155?text=Product'}
                  alt={product.title}
                  className="h-24 w-24 rounded-[20px] object-cover"
                />
                <div className="flex flex-col justify-center">
                  <p className="text-base font-bold text-slate-950">{product.title}</p>
                  <p className="mt-1 text-sm font-medium text-slate-600">{formatPrice(product.basePrice)}</p>
                  <div className="mt-2 flex gap-2">
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500 uppercase">ACTIVE</span>
                  </div>
                </div>
              </article>
            ))}
            {!recentProducts.length && (
              <div className="col-span-full rounded-[28px] border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500">
                No recent products to display.
              </div>
            )}
          </div>
        </section>

        <section className="rounded-[34px] bg-slate-950 p-8 text-white shadow-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-slate-400">Quick Actions</p>
          <h3 className="mt-4 text-3xl font-bold leading-tight">Manage your store effortlessly.</h3>
          <p className="mt-4 text-sm leading-relaxed text-slate-300">
            From the admin console, you can oversee seller onboarding, verify product templates, and monitor overall platform health.
          </p>
          <div className="mt-8 space-y-3">
            {[
              { label: 'View Analytics', color: 'bg-white/10' },
              { label: 'Platform Settings', color: 'bg-white/10' },
              { label: 'User Verification', color: 'bg-white/10' },
            ].map((action) => (
              <button
                key={action.label}
                className={`w-full rounded-2xl ${action.color} py-4 text-sm font-bold transition hover:bg-white/20`}
              >
                {action.label}
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
