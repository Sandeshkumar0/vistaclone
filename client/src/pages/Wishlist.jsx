import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import LoadingScreen from '../common/LoadingScreen';
import SectionHeading from '../common/SectionHeading';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useCartStore } from '../store/cartStore';
import { getWishlist, removeFromWishlist } from '../services/wishlistService';
import { formatPrice } from '../utils/formatPrice';
import { getItemPricing } from '../utils/cartPricing';

export default function Wishlist() {
  useDocumentTitle('Wishlist');
  const { isAuthenticated } = useAuth();
  const { pushToast } = useToast();
  const navigate = useNavigate();
  const addItem = useCartStore((state) => state.addItem);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [items, setItems] = useState([]);

  useEffect(() => {
    let active = true;

    async function loadWishlist() {
      if (!isAuthenticated) {
        setLoading(false);
        return;
      }

      try {
        const data = await getWishlist();
        if (active) {
          setItems(data.wishlists || []);
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.response?.data?.message || 'Failed to load wishlist.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadWishlist();

    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  async function handleAddToCart(entry) {
    if (!entry?.product?.id) return;

    try {
      await addItem({ productId: entry.product.id, quantity: 1 });
      await removeFromWishlist(entry.product.id);
      setItems((current) => current.filter((item) => item.id !== entry.id));
      pushToast({ title: 'Added to cart', tone: 'success' });
      navigate('/cart');
    } catch (requestError) {
      pushToast({
        title: 'Unable to add to cart',
        description: requestError.response?.data?.message || 'Please try again.',
        tone: 'error',
      });
    }
  }

  async function handleRemove(entry) {
    if (!entry?.product?.id) return;

    try {
      await removeFromWishlist(entry.product.id);
      setItems((current) => current.filter((item) => item.id !== entry.id));
      pushToast({ title: 'Removed from wishlist', tone: 'success' });
    } catch (requestError) {
      pushToast({
        title: 'Remove failed',
        description: requestError.response?.data?.message || 'Please try again.',
        tone: 'error',
      });
    }
  }

  if (loading) {
    return <LoadingScreen label="Loading wishlist" />;
  }

  if (!isAuthenticated) {
    return (
      <div className="rounded-[28px] border border-dashed border-line bg-white/70 p-8 text-sm text-slate-600">
        Please sign in to view your wishlist.
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <SectionHeading
        eyebrow="Wishlist"
        title="Saved products"
        description="Save items first, then add them to cart when you are ready to purchase."
        action={
          <Button as={Link} to="/products" variant="secondary">
            Browse products
          </Button>
        }
      />

      {error ? <div className="rounded-[28px] border border-red-200 bg-red-50 p-5 text-sm text-red-700">{error}</div> : null}

      {items.length ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {items.map((entry) => {
            const pricing = getItemPricing({ product: entry.product, quantity: 1 });

            return (
              <article key={entry.id} className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_12px_30px_rgba(15,23,42,0.05)]">
                <img
                  src={entry.product?.thumbnail || entry.product?.imageUrl || 'https://placehold.co/600x400/f1f5f9/334155?text=Wishlist'}
                  alt={entry.product?.title || entry.product?.name}
                  className="h-40 w-full rounded-[22px] object-cover"
                />
                <div className="mt-4 space-y-2">
                  <p className="text-lg font-semibold text-slate-950">{entry.product?.title || entry.product?.name}</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-sm text-slate-400 line-through">{formatPrice(pricing.baseLine)}</span>
                    <span className="text-lg font-semibold text-slate-900">{formatPrice(pricing.discountedLine)}</span>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button onClick={() => handleAddToCart(entry)} className="flex-1">
                    Add to cart
                  </Button>
                  <Button variant="secondary" onClick={() => handleRemove(entry)} className="flex-1">
                    Remove
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="rounded-[28px] border border-dashed border-line bg-white/70 p-8 text-sm text-slate-600">
          Your wishlist is empty. Save items to see them here.
        </div>
      )}
    </div>
  );
}
