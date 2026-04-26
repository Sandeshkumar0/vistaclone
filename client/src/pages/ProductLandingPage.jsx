import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Button from '../components/Button';
import CatalogBreadcrumb from '../components/CatalogBreadcrumb';
import LoadingScreen from '../common/LoadingScreen';
import useDocumentTitle from '../hooks/useDocumentTitle';
import WishlistButton from '../components/WishlistButton';
import { getShapesByCategory } from '../services/productService';
import { getCategoryMeta, getDemoShapesByCategory, mergeShapes } from '../data/vistaprintCatalog';
import { formatPrice } from '../utils/formatPrice';

function RatingStars({ value = 4 }) {
  const rounded = Math.max(0, Math.min(5, Math.round(Number(value) || 0)));

  return (
    <div className="flex items-center gap-1 text-amber-500">
      {Array.from({ length: 5 }).map((_, index) => (
        <span key={index} className={index < rounded ? 'text-amber-500' : 'text-slate-300'}>
          ★
        </span>
      ))}
    </div>
  );
}

function resolveShapePrice(shape) {
  const product = shape?.products?.[0];
  const tier = product?.pricingTiers?.[0];
  const price = tier?.price || product?.basePrice || product?.price || 200;
  return Number(price) || 200;
}

function resolveShapeRating(shape) {
  const base = Math.max(4, 4.2 + (shape?.products?.length || 0) * 0.1);
  return Number(base.toFixed(1));
}

export default function ProductLandingPage() {
  const { category } = useParams();
  const navigate = useNavigate();
  const meta = getCategoryMeta(category);

  useDocumentTitle(meta.title);

  const [shapes, setShapes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function load() {
      const demoShapes = getDemoShapesByCategory(category);

      try {
        const data = await getShapesByCategory(category);
        if (active) {
          setShapes(mergeShapes(demoShapes, data.shapes || []));
          setError('');
        }
      } catch (requestError) {
        if (active) {
          setShapes(demoShapes);
          setError((demoShapes || []).length ? '' : requestError.response?.data?.message || 'Failed to load shapes.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [category]);

  const firstShape = shapes[0] || null;
  const firstProduct = firstShape?.products?.[0] || null;
  const heroTarget = firstProduct
    ? `/product/${category}/${firstShape.slug}/${firstProduct.id}/templates`
    : firstShape
      ? `/product/${category}/${firstShape.slug}`
      : `/product/${category}`;

  const heroActions = useMemo(
    () => [
      { label: 'Browse Templates', to: heroTarget, primary: true },
      { label: 'Upload Design', to: firstProduct ? `/editor/${firstProduct.id}` : '/products' },
      { label: 'Reorder', to: '/orders' },
    ],
    [heroTarget, firstProduct],
  );

  if (loading) {
    return <LoadingScreen label="Loading category" />;
  }

  return (
    <div className="space-y-10">
      <CatalogBreadcrumb
        items={[
          { label: 'Home', to: '/' },
          { label: meta.title, to: `/product/${category}` },
        ]}
      />

      <section className="bg-[#293848] rounded-[24px] px-6 py-12 sm:px-12 sm:py-16 shadow-lg overflow-hidden relative">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] items-center relative z-10">
          <div className="text-white">
            <h1 className="text-4xl sm:text-5xl font-semibold mb-4">
              {meta.title || 'Visiting Cards'}
            </h1>
            <p className="text-lg leading-7 mb-8 text-slate-200">
              Design and print professional {meta.title?.toLowerCase() || 'visiting cards'} with high-definition printing capturing rich colors on premium quality paper.
            </p>

            <div className="flex flex-wrap gap-4">
              {heroActions.map((action) => (
                <Button
                  key={action.label}
                  as={Link}
                  to={action.to}
                  size="md"
                  className={action.primary ? 'bg-white !text-black hover:bg-slate-100 font-semibold px-6 py-3 !rounded-md shadow-sm' : 'border border-slate-300 !text-white hover:bg-white/10 font-semibold px-6 py-3 !rounded-md'}
                  variant={action.primary ? 'primary' : 'ghost'}
                >
                  {action.label}
                </Button>
              ))}
            </div>
          </div>

          <div className="flex justify-end lg:justify-center group">
            <div className="relative w-full max-w-[320px] aspect-[4/3] rounded-[20px] overflow-hidden drop-shadow-[0_20px_40px_rgba(0,0,0,0.3)] bg-slate-100 flex items-center justify-center transform transition duration-500 hover:scale-105 hover:-rotate-2">
              <img
                src={`https://api.dicebear.com/7.x/shapes/svg?seed=${category || 'cards'}`}
                alt={meta.title || 'Category preview'}
                className="w-48 h-48 opacity-80"
              />
            </div>
          </div>
        </div>
      </section>

      <section id="shape-grid" className="space-y-6 pt-6">
        <div>
          <h2 className="text-[28px] font-bold text-slate-900 tracking-tight">Shop by shapes</h2>
          <p className="mt-2 text-[15px] text-slate-600">Select from various shapes & sizes.</p>
        </div>

        {error ? <div className="rounded-[28px] border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">{error}</div> : null}

        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6">
          {shapes.map((shape) => {
            const price = resolveShapePrice(shape);
            const unitPrice = price / 100;
            const rating = resolveShapeRating(shape);
            const productId = shape.products?.[0]?.id;

            return (
              <Link
                key={shape.id}
                to={`/product/${category}/${shape.slug}`}
                className="group flex flex-col"
              >
                <div className="relative aspect-square overflow-hidden rounded-[24px] bg-slate-50 border border-slate-200 p-2">
                  <img
                    src={`https://api.dicebear.com/7.x/shapes/svg?seed=${shape.name}`}
                    alt={shape.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105 opacity-80 rounded-[18px]"
                  />
                  {productId ? (
                    <div className="absolute right-3 top-3">
                      <WishlistButton productId={productId} size="sm" />
                    </div>
                  ) : null}
                </div>
                <div className="pt-4 px-1">
                  <h3 className="text-[16px] font-semibold text-slate-900 group-hover:underline">{shape.name}</h3>
                  <p className="mt-1 text-[13px] text-slate-500 line-clamp-2 leading-relaxed">Same Day Delivery - Mumbai, Bengaluru & Hyderabad</p>
                  <div className="mt-2 flex items-center gap-1.5 text-[13px] text-slate-600">
                    <span className="text-[#e58a22] text-[15px]">★★★★<span className="opacity-40">★</span></span>
                    <span className="font-medium">{rating.toFixed(1)}</span>
                    <span className="text-slate-400">({Math.floor(Math.random() * 2000) + 10})</span>
                  </div>
                  <div className="mt-2">
                    <p className="text-[14px] text-slate-600">From <span className="font-semibold text-slate-900">{formatPrice(price)}</span></p>
                    <p className="text-[12px] text-slate-400">{formatPrice(unitPrice)} each / 100 units</p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {!shapes.length && !error ? (
          <div className="rounded-[28px] border border-dashed border-slate-300 bg-white p-8 text-sm text-slate-600">
            No shapes have been added for this category yet.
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
              to={`/product/${category}/${paper.name.toLowerCase().replace(/ /g, '-')}/vc-standard`}
              state={{ title: `${paper.name} Visiting Cards`, finish: paper.name }}
              className="group flex flex-col"
            >
              <div className="relative aspect-square overflow-hidden rounded-[24px] bg-slate-50 border border-slate-200">
                <img src={`https://api.dicebear.com/7.x/identicon/svg?seed=${paper.name}`} alt={paper.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105 opacity-80" />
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
