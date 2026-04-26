import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Button from '../components/Button';
import ProductCard from '../products/ProductCard';
import LoadingScreen from '../common/LoadingScreen';
import SectionHeading from '../common/SectionHeading';
import EditorChoiceModal from '../common/EditorChoiceModal';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getProducts } from '../services/productService';
import { openCanvaDesign } from '../services/canvaService';
import useCanvaConfig from '../hooks/useCanvaConfig';
import { matchesProductCategory, matchesProductSearch } from '../utils/productDisplay';

function prettyLabel(value) {
  return String(value || '')
    .split(/[-_]/g)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export default function Products() {
  useDocumentTitle('Products');
  const { isAuthenticated, user } = useAuth();
  const { pushToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [editorChoiceOpen, setEditorChoiceOpen] = useState(false);
  const selectedCategory = searchParams.get('category') || '';
  const searchQuery = searchParams.get('search') || '';
  const { loading: canvaLoading, enabled: canvaEnabled } = useCanvaConfig();

  const filteredProducts = useMemo(
    () =>
      products.filter(
        (product) => matchesProductCategory(product, selectedCategory) && matchesProductSearch(product, searchQuery),
      ),
    [products, selectedCategory, searchQuery],
  );

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      try {
        const data = await getProducts();
        if (active) {
          setProducts(data.products || []);
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.response?.data?.message || 'Failed to load products.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadProducts();

    return () => {
      active = false;
    };
  }, []);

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

    const categorySlug = selectedProduct.category?.slug || selectedProduct.category || '';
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

  const roleLabel = user?.role === 'SELLER' ? 'Seller' : user?.role === 'ADMIN' ? 'Admin' : 'User';

  return (
    <div className="space-y-8">
      <SectionHeading
        eyebrow="Product listing"
        title={
          selectedCategory
            ? `${prettyLabel(selectedCategory)} products`
            : searchQuery
              ? `Results for "${searchQuery}"`
              : 'Simple product catalog for Week 1.'
        }
        description={
          searchQuery
            ? `Showing products that match "${searchQuery}"${selectedCategory ? ` in ${prettyLabel(selectedCategory)}` : ''}.`
            : selectedCategory
            ? `Seller products filtered by ${prettyLabel(selectedCategory)}. Click a card to open details, pricing, and customization.`
            : 'These are the first print products to validate the flow while the design editor is connected.'
        }
        action={
          isAuthenticated ? (
            <Button
              as={Link}
              to={user?.role === 'ADMIN' ? '/admin' : user?.role === 'SELLER' ? '/seller' : '/dashboard'}
              variant="secondary"
            >
              Go to {user?.role === 'ADMIN' ? 'admin' : user?.role === 'SELLER' ? 'seller dashboard' : 'dashboard'}
            </Button>
          ) : (
            <Button as={Link} to="/login" variant="secondary">
              Login to continue
            </Button>
          )
        }
      />

      {loading ? <LoadingScreen label="Loading products" /> : null}

      {!loading && error ? (
        <div className="rounded-3xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">{error}</div>
      ) : null}

      {!loading && !error ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} onSelect={handleProductSelect} />
          ))}
        </div>
      ) : null}

      {!loading && !error && selectedCategory && filteredProducts.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 text-sm text-slate-700 shadow-[0_12px_30px_rgba(15,23,42,0.05)]">
          No products matched this category yet.{' '}
          <Link to="/products" className="font-medium text-slate-950 underline decoration-slate-300 underline-offset-4">
            View all products
          </Link>
          .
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
