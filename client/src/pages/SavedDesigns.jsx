import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/Button';
import LoadingScreen from '../common/LoadingScreen';
import SectionHeading from '../common/SectionHeading';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { getMyDesigns } from '../services/designService';
import { useAuth } from '../context/AuthContext';

export default function SavedDesigns() {
  useDocumentTitle('Saved Designs');
  const { isAuthenticated } = useAuth();
  const [designs, setDesigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadDesigns() {
      try {
        const data = await getMyDesigns();
        if (active) {
          const dummyDesigns = [
            { id: 'design-1', name: 'Standard Business Card', product: { title: 'Standard Visiting Card', thumbnail: 'https://placehold.co/1200x800/f8fafc/94a3b8?text=Business+Card' }, productId: 'dummy' },
            { id: 'design-2', name: 'Custom T-Shirt - Black', product: { title: 'Unisex T-Shirt', thumbnail: 'https://placehold.co/1200x800/f8fafc/94a3b8?text=T-Shirt' }, productId: 'dummy' }
          ];
          setDesigns(data.designs && data.designs.length > 0 ? data.designs : dummyDesigns);
        }
      } catch (designError) {
        if (active) {
          setError(designError.response?.data?.message || 'Failed to load designs.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadDesigns();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <LoadingScreen label="Loading saved designs" />;
  }

  return (
    <div className="relative">
      {!isAuthenticated && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/60 backdrop-blur-sm">
          <div className="w-[400px] rounded-[32px] border border-slate-200 bg-white p-8 shadow-[0_40px_100px_rgba(15,23,42,0.15)] text-center">
            <h2 className="text-2xl font-bold text-slate-900">Sign in to view favorites</h2>
            <p className="mt-2 text-sm text-slate-600">Please sign in or create an account to access your saved designs and favorites.</p>
            <div className="mt-6 flex flex-col gap-3">
              <Button as={Link} to="/login" className="w-full">Sign In</Button>
              <Button as={Link} to="/signup" variant="secondary" className="w-full">Create an Account</Button>
            </div>
          </div>
        </div>
      )}

      <div className={`space-y-8 ${!isAuthenticated ? 'pointer-events-none' : ''}`}>
        <SectionHeading
          eyebrow="Saved designs"
          title="All designs you saved so far."
          description="These designs are stored on the backend and can later sync into a proper design vault."
          action={
            <Button as={Link} to="/products" variant="secondary">
              Browse products
            </Button>
          }
        />

        {error ? <div className="rounded-[28px] border border-red-200 bg-red-50 p-5 text-sm text-red-700">{error}</div> : null}

      {designs.length ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {designs.map((design) => (
            <article key={design.id} className="rounded-[28px] border border-line bg-white/85 p-5 shadow-soft">
              <img
                src={design.previewImage || design.product?.thumbnail || design.product?.imageUrl || 'https://placehold.co/1200x800/f1f5f9/334155?text=Design'}
                alt={design.name}
                className="h-44 w-full rounded-[22px] object-cover"
              />
              <div className="mt-4">
                <p className="text-lg font-semibold text-slate-900">{design.name}</p>
                <p className="mt-1 text-sm text-slate-600">{design.product?.title || design.product?.name || 'Linked product'}</p>
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                <Button as={Link} to={`/editor/${design.productId}`} variant="secondary" className="flex-1">
                  Open editor
                </Button>
                <Button as={Link} to="/cart" variant="ghost" className="flex-1">
                  Go to cart
                </Button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-[28px] border border-dashed border-line bg-white/70 p-8 text-sm text-slate-600">
          No saved designs yet. Open an editor, add a text layer, and save your work.
        </div>
      )}
      </div>
    </div>
  );
}
