import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import CatalogBreadcrumb from '../components/CatalogBreadcrumb';
import LoadingScreen from '../common/LoadingScreen';
import EditorChoiceModal from '../common/EditorChoiceModal';
import useDocumentTitle from '../hooks/useDocumentTitle';
import WishlistButton from '../components/WishlistButton';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getShapesByCategory } from '../services/productService';
import { openCanvaDesign } from '../services/canvaService';
import useCanvaConfig from '../hooks/useCanvaConfig';
import { getCategoryMeta, getDemoShapeBySlug, getDemoShapesByCategory, mergeShapes } from '../data/vistaprintCatalog';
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

function resolveProductPrice(product) {
  const tier = product?.pricingTiers?.[0];
  return Number(tier?.price || product?.basePrice || 200) || 200;
}

function resolveProductRating(product) {
  const base = 4.3 + Math.min((product?.variants?.length || 0) * 0.1, 0.5);
  return Number(base.toFixed(1));
}

export default function ShapeListingPage() {
  const { category, shape } = useParams();
  const navigate = useNavigate();
  const meta = getCategoryMeta(category);
  const { user } = useAuth();
  const { pushToast } = useToast();

  useDocumentTitle(`${meta.title} - ${shape}`);

  const [shapeData, setShapeData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [editorChoiceOpen, setEditorChoiceOpen] = useState(false);
  const { loading: canvaLoading, enabled: canvaEnabled } = useCanvaConfig();

  useEffect(() => {
    let active = true;

    async function load() {
      const demoShape = getDemoShapeBySlug(category, shape);
      const demoShapes = getDemoShapesByCategory(category);

      try {
        const data = await getShapesByCategory(category);
        const foundShape = mergeShapes(demoShapes, data.shapes || []).find((item) => item.slug === shape) || demoShape;

        if (active) {
          setShapeData(foundShape);
          setError('');
        }
      } catch (requestError) {
        if (active) {
          setShapeData(demoShape);
          setError(demoShape ? '' : requestError.response?.data?.message || 'Failed to load shape.');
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
  }, [category, shape]);

  const products = useMemo(() => shapeData?.products || [], [shapeData]);
  const roleLabel = user?.role === 'SELLER' ? 'Seller' : user?.role === 'ADMIN' ? 'Admin' : 'User';

  const handleProductSelect = (product) => {
    setSelectedProduct(product);
    setEditorChoiceOpen(true);
  };

  const handleEditorChoice = async (choice) => {
    if (!selectedProduct) return;

    if (choice === 'fabric') {
      setEditorChoiceOpen(false);
      navigate(`/editor/${selectedProduct.id}`);
      return;
    }

    if (canvaLoading) {
      pushToast({
        title: 'Loading Canva settings',
        description: 'Please wait while we fetch the Canva configuration from the backend.',
      });
      return;
    }

    if (!canvaEnabled) {
      pushToast({
        title: 'Canva not configured',
        description: 'Set CANVA_CLIENT_ID on the server to enable Canva.',
        tone: 'error',
      });
      return;
    }

    setEditorChoiceOpen(false);

    const categorySlug = selectedProduct.category?.slug || selectedProduct.category || category || '';
    const canvaProductType = categorySlug === 'visiting-cards' ? 'card' : categorySlug;

    try {
      await openCanvaDesign({
        productType: canvaProductType,
        title: selectedProduct.title || selectedProduct.name || 'Design',
        onDesignPublish: () => {
          pushToast({
            title: 'Design published',
            description: 'Your Canva export is ready. Continue to add it to your product.',
            tone: 'success',
          });
        },
      });
    } catch (canvaError) {
      pushToast({
        title: 'Canva launch failed',
        description: canvaError?.message || 'Unable to open Canva editor right now.',
        tone: 'error',
      });
    }
  };

  if (loading) {
    return <LoadingScreen label="Loading shape listing" />;
  }

  if (error) {
    return <div className="rounded-[28px] border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">{error}</div>;
  }

  if (!shapeData) {
    return <div className="rounded-[28px] border border-slate-200 bg-white p-6 text-sm text-slate-600">Shape not found.</div>;
  }

  return (
    <div className="space-y-8">
      <CatalogBreadcrumb
        items={[
          { label: 'Home', to: '/' },
          { label: meta.title, to: `/product/${category}` },
          { label: shapeData.name, to: `/product/${category}/${shapeData.slug}` },
        ]}
      />

      <section>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight text-slate-950">{shapeData.name}</h1>
            <p className="mt-3 text-base leading-7 text-slate-600">
              Showing all seller products for this shape and type.
            </p>
          </div>

          <div className="rounded-[24px] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
            {products.length} results
          </div>
        </div>
      </section>

      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {products.map((product) => {
          const price = resolveProductPrice(product);
          const rating = resolveProductRating(product);
          const reviewCount = Math.max(12, (product.variants?.length || 1) * 18);

          return (
            <article
              key={product.id}
              className="group overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_12px_30px_rgba(15,23,42,0.05)] transition hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(15,23,42,0.1)]"
            >
              <div
                role="button"
                tabIndex={0}
                onClick={() => handleProductSelect(product)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    handleProductSelect(product);
                  }
                }}
                className="block w-full cursor-pointer text-left"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-slate-50 p-4">
                    <img
                      src={product.mockupImage || product.thumbnail || product.imageUrl || shapeData.thumbnail || meta.heroImage}
                      alt={product.title}
                      className="h-full w-full rounded-[22px] object-cover transition duration-500 group-hover:scale-110"
                    />
                  <div className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-medium text-slate-700 backdrop-blur">
                    {product.seller?.name || 'Seller product'}
                  </div>
                  <div className="absolute right-4 top-4">
                    <WishlistButton productId={product.id} size="sm" />
                  </div>
                </div>

                <div className="space-y-4 p-5">
                  <div>
                    <p className="text-lg font-semibold text-slate-950">{product.title}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <RatingStars value={rating} />
                      <span className="text-sm text-slate-500">
                        {rating.toFixed(1)} ({reviewCount})
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1 text-sm text-slate-600">
                    <p>Same Day - Mumbai, Bengaluru</p>
                    <p className="font-medium text-slate-900">From {formatPrice(price)}</p>
                    <p className="text-xs text-slate-500">{formatPrice(price / 100)} each / 100 units</p>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {!products.length ? (
        <div className="rounded-[28px] border border-dashed border-slate-300 bg-white p-8 text-sm text-slate-600">
          No products available for this shape yet.
        </div>
      ) : null}

      <EditorChoiceModal
        open={editorChoiceOpen}
        onClose={() => setEditorChoiceOpen(false)}
        onSelect={handleEditorChoice}
        productTitle={selectedProduct?.title || selectedProduct?.name}
        canvaEnabled={canvaEnabled}
        canvaLoading={canvaLoading}
        roleLabel={roleLabel}
      />
    </div>
  );
}
