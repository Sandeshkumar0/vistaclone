import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/Button';
import LoadingScreen from '../common/LoadingScreen';
import SectionHeading from '../common/SectionHeading';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { useAuth } from '../context/AuthContext';
import { getProducts } from '../services/productService';
import { formatPrice } from '../utils/formatPrice';
import { getRecentProductIds, getSavedDrafts } from '../utils/storage';

export default function Projects() {
  useDocumentTitle('Projects');
  const { user, isAuthenticated } = useAuth();
  const [recentProducts, setRecentProducts] = useState([]);
  const [savedDrafts, setSavedDrafts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadProjectData() {
      try {
        const productsData = await getProducts();
        const recentIds = getRecentProductIds();
        const allProducts = productsData.products || [];
        const recent = recentIds
          .map((id) => allProducts.find((product) => product.id === id))
          .filter(Boolean);

        if (active) {
          const dummyRecent = [
            { id: 'dummy-1', title: 'Embroidered Cap Design', basePrice: 450, thumbnail: 'https://placehold.co/400x300/f8fafc/94a3b8?text=Cap+Design' },
            { id: 'dummy-2', title: 'Company Logo V1', basePrice: 200, thumbnail: 'https://placehold.co/400x300/f8fafc/94a3b8?text=Logo+Design' }
          ];
          const dummyDrafts = [
            { id: 'draft-1', name: 'Standard Business Card', description: 'Front and back design for marketing.' },
            { id: 'draft-2', name: 'Custom T-Shirt - Black', description: 'Event uniform design.' }
          ];

          setRecentProducts(recent.length > 0 ? recent : dummyRecent);
          const drafts = getSavedDrafts();
          setSavedDrafts(drafts.length > 0 ? drafts : dummyDrafts);
        }
      } catch (projectError) {
        if (active) {
          setError(projectError.response?.data?.message || 'Failed to load projects.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadProjectData();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <LoadingScreen label="Loading projects" />;
  }

  return (
    <div className="relative">
      {!isAuthenticated && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/60 backdrop-blur-sm">
          <div className="w-[400px] rounded-[32px] border border-slate-200 bg-white p-8 shadow-[0_40px_100px_rgba(15,23,42,0.15)] text-center">
            <h2 className="text-2xl font-bold text-slate-900">Sign in to view projects</h2>
            <p className="mt-2 text-sm text-slate-600">Please sign in or create an account to access your saved projects and recent designs.</p>
            <div className="mt-6 flex flex-col gap-3">
              <Button as={Link} to="/login" className="w-full">Sign In</Button>
              <Button as={Link} to="/signup" variant="secondary" className="w-full">Create an Account</Button>
            </div>
          </div>
        </div>
      )}

      <div className={`space-y-8 ${!isAuthenticated ? 'pointer-events-none' : ''}`}>
        {error ? (
        <div className="rounded-[28px] border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      <SectionHeading
        eyebrow="Projects"
        title={`Welcome, ${user?.name || 'Designer'}.`}
        description="This is the project vault for saved work, recent items, and draft placeholders."
      />

      <section>
        <div className="rounded-[28px] border border-line bg-white/85 p-6 shadow-soft">
          <p className="text-sm font-semibold uppercase tracking-[0.26em] text-teal-700">Quick actions</p>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {[
              { title: 'Browse Products', text: 'Open the product listing and start a new item.', to: '/products' },
              { title: 'Saved Projects', text: 'See projects saved for later in local storage.', href: '#saved-projects' }
            ].map((item) => (
              <div key={item.title} className="rounded-3xl border border-line bg-paper p-5">
                <p className="text-base font-semibold text-slate-900">{item.title}</p>
                <p className="mt-2 text-sm leading-6 text-slate-600">{item.text}</p>
                {item.to ? (
                  <Button as={Link} to={item.to} variant="secondary" size="sm" className="mt-4">
                    Open
                  </Button>
                ) : (
                  <Button as="a" href={item.href} variant="secondary" size="sm" className="mt-4">
                    Open
                  </Button>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <SectionHeading
          eyebrow="Recent projects"
          title="Projects opened most recently."
          description="These are derived from local storage for Week 1 and can be moved to the database later."
        />

        {recentProducts.length ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4" id="recent-products">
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
                  Open
                </Button>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-[28px] border border-dashed border-line bg-white/70 p-6 text-sm text-slate-600">
            No recent projects yet. Open a product to populate this section.
          </div>
        )}
      </section>

      <section id="saved-projects">
        <SectionHeading
          eyebrow="Saved projects"
          title="All saved projects live here."
          description="This is the Week 1 project vault. Later it can become a real database-backed projects area."
        />

        {savedDrafts.length ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {savedDrafts.map((draft) => (
              <article key={draft.id} className="rounded-[28px] border border-line bg-white/85 p-5 shadow-soft">
                <p className="text-lg font-semibold text-slate-900">{draft.name}</p>
                <p className="mt-2 text-sm leading-6 text-slate-600">{draft.description}</p>
                <Button as={Link} to={`/products/${draft.id}`} variant="secondary" className="mt-4 w-full">
                  Resume
                </Button>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-[28px] border border-dashed border-line bg-white/70 p-6 text-sm text-slate-600">
            No saved projects yet. Use "Save for later" from a product detail page.
          </div>
        )}
      </section>
      </div>
    </div>
  );
}
