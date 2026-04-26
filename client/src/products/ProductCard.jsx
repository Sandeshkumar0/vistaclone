// NOTE: Place product images in /public/assets/categories/
// Naming: visiting-cards.jpg | pens.jpg | caps.jpg
//         t-shirts.jpg | posters.jpg | default.jpg
import { Link } from 'react-router-dom';
import Button from '../components/Button';
import { formatPrice } from '../utils/formatPrice';
import { getProductCategoryLabel, getProductBasePrice, getProductDescription } from '../utils/productDisplay';

export default function ProductCard({ product, compact = false, showAction = true, onSelect }) {
  if (!product) return null;
  const title = product.title || product.name || '';

  const categoryFallbackMap = {
    'visiting-cards': '/assets/categories/visiting-cards.jpg',
    'pens': '/assets/categories/pens.jpg',
    'caps': '/assets/categories/caps.jpg',
    't-shirts': '/assets/categories/t-shirts.jpg',
    'posters': '/assets/categories/posters.jpg',
  };

  const categoryStr = typeof product.category === 'string'
    ? product.category
    : (product.category?.slug || product.category?.name || product.type || '');

  const category = String(categoryStr || '').toLowerCase().replace(/\s+/g, '-');

  const fallbackImage = categoryFallbackMap[category] ||
    '/assets/categories/default.jpg';

  const thumbnail = 
    product.thumbnail || 
    product.imageUrl || 
    product.image || 
    fallbackImage;
  const detailsHref = `/products/${product.id}`;
  const categoryLabel = getProductCategoryLabel(product);
  const price = getProductBasePrice(product);
  const description = getProductDescription(product);

  const handleCardClick = (event) => {
    if (!onSelect || event.defaultPrevented) return;
    if (event.target.closest('[data-ignore-select]')) return;
    event.preventDefault();
    onSelect(product);
  };

  return (
    <article
      className="group overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_12px_30px_rgba(15,23,42,0.05)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(15,23,42,0.1)]"
      onClick={handleCardClick}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-slate-100 via-white to-stone-100">
        <Link to={detailsHref} className="block h-full w-full">
          <img
            src={thumbnail}
            alt={title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
            loading="lazy"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = `https://placehold.co/600x400/f1f5f9/334155?text=${encodeURIComponent(title)}`;
            }}
          />
        </Link>
        <div className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-700 backdrop-blur">
          Ready to customize
        </div>
        <button
          type="button"
          aria-label="Save product"
          data-ignore-select
          className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-900 shadow-[0_12px_24px_rgba(15,23,42,0.14)] transition hover:scale-105"
        >
          ♡
        </button>
      </div>

      <div className={compact ? 'p-4' : 'p-5'}>
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">{categoryLabel}</p>
        <div className="flex items-start justify-between gap-4">
          <div>
            <Link to={detailsHref}>
              <h3 className={compact ? 'text-base font-semibold text-slate-950' : 'text-lg font-semibold text-slate-950'}>
                {title}
              </h3>
            </Link>
            <p className={compact ? 'mt-1 text-sm text-slate-500' : 'mt-2 text-sm leading-6 text-slate-600'}>
              {description}
            </p>
          </div>
          <p className="shrink-0 text-sm font-semibold text-slate-950">{formatPrice(price)}</p>
        </div>

        {showAction ? (
          <div className="mt-5">
            <Button as={Link} to={`/products/${product.id}`} className="w-full">
              Customize
            </Button>
          </div>
        ) : (
          <div className="mt-4">
            <Link to={detailsHref} className="text-sm font-medium text-slate-700 underline decoration-slate-300 underline-offset-4">
              View details
            </Link>
          </div>
        )}
      </div>
    </article>
  );
}
