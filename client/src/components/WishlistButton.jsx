import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { addToWishlist, checkIfWishlisted, removeFromWishlist } from '../services/wishlistService';

export default function WishlistButton({ productId, className = '', size = 'md', compactLabel = false }) {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { pushToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);

  useEffect(() => {
    let active = true;

    async function load() {
      if (!productId || !isAuthenticated) return;

      try {
        const data = await checkIfWishlisted(productId);
        if (active) {
          setWishlisted(Boolean(data.wishlisted));
        }
      } catch {
        if (active) {
          setWishlisted(false);
        }
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [productId, isAuthenticated]);

  async function toggleWishlist() {
    if (!isAuthenticated) {
      pushToast({
        title: 'Sign in to save items',
        description: 'Wishlist items are saved to your account.',
        tone: 'default',
      });
      navigate('/login');
      return;
    }

    setLoading(true);
    try {
      if (wishlisted) {
        await removeFromWishlist(productId);
        setWishlisted(false);
        pushToast({ title: 'Removed from wishlist', tone: 'success' });
      } else {
        await addToWishlist(productId);
        setWishlisted(true);
        pushToast({ title: 'Saved to wishlist', tone: 'success' });
      }
    } catch (error) {
      pushToast({
        title: 'Wishlist update failed',
        description: error.response?.data?.message || error.message || 'Please try again.',
        tone: 'error',
      });
    } finally {
      setLoading(false);
    }
  }

  const sizeClass = size === 'sm' ? 'h-9 w-9' : 'h-10 w-10';

  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        toggleWishlist();
      }}
      disabled={loading}
      aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
      className={`inline-flex items-center justify-center rounded-full border bg-white text-slate-900 shadow-[0_12px_24px_rgba(15,23,42,0.12)] transition hover:scale-105 disabled:cursor-wait disabled:opacity-60 ${sizeClass} ${className}`}
      title={compactLabel ? undefined : wishlisted ? 'Saved' : 'Save'}
    >
      <span className={wishlisted ? 'text-rose-500' : 'text-slate-900'}>{wishlisted ? '♥' : '♡'}</span>
    </button>
  );
}
