import { useEffect, useMemo, useState } from 'react';
import Button from '../components/Button';
import LoadingScreen from '../common/LoadingScreen';
import SectionHeading from '../common/SectionHeading';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { getCategories } from '../services/categoryService';
import { createProduct, deleteProduct, getProducts, updateProduct } from '../services/productService';
import { formatPrice } from '../utils/formatPrice';

const initialForm = {
  title: '',
  slug: '',
  description: '',
  basePrice: '',
  categoryId: '',
  thumbnail: '',
  customizable: true,
  status: 'ACTIVE',
  imagesInput: '',
  variantsInput: '',
};

function productToForm(product) {
  return {
    title: product.title || '',
    slug: product.slug || '',
    description: product.description || '',
    basePrice: String(product.basePrice || ''),
    categoryId: product.categoryId || '',
    thumbnail: product.thumbnail || '',
    customizable: Boolean(product.customizable),
    status: product.status || 'ACTIVE',
    imagesInput: (product.images || []).map((image) => `${image.url}|${image.alt || ''}`).join('\n'),
    variantsInput: (product.variants || [])
      .map((variant) => `${variant.label}|${variant.priceDelta || 0}|${variant.sku || ''}`)
      .join('\n'),
  };
}

function parseImages(input) {
  return String(input || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [url, alt] = line.split('|').map((part) => part.trim());
      return { url, alt };
    })
    .filter((item) => item.url);
}

function parseVariants(input) {
  return String(input || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [label, priceDelta, sku] = line.split('|').map((part) => part.trim());
      return {
        label,
        priceDelta: Number(priceDelta || 0),
        sku,
        isDefault: false,
      };
    })
    .filter((item) => item.label);
}

export default function AdminProducts() {
  useDocumentTitle('Admin Products');
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    let active = true;

    async function loadData() {
      try {
        const [categoriesData, productsData] = await Promise.all([
          getCategories(),
          getProducts({ status: 'ALL' }),
        ]);
        if (active) {
          setCategories(categoriesData.categories || []);
          setProducts(productsData.products || []);
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.response?.data?.message || 'Failed to load admin products.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      active = false;
    };
  }, []);

  const selectedProduct = useMemo(
    () => products.find((product) => product.id === selectedProductId) || null,
    [products, selectedProductId],
  );

  useEffect(() => {
    if (selectedProduct) {
      setForm(productToForm(selectedProduct));
    }
  }, [selectedProduct]);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
  }

  function resetForm() {
    setSelectedProductId('');
    setForm(initialForm);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');

    const payload = {
      title: form.title,
      slug: form.slug,
      description: form.description,
      basePrice: Number(form.basePrice || 0),
      categoryId: form.categoryId,
      thumbnail: form.thumbnail,
      customizable: Boolean(form.customizable),
      status: form.status,
      images: parseImages(form.imagesInput),
      variants: parseVariants(form.variantsInput),
    };

    try {
      const response = selectedProductId
        ? await updateProduct(selectedProductId, payload)
        : await createProduct(payload);

      const updatedProduct = response.product;
      setProducts((current) => {
        const remaining = current.filter((item) => item.id !== updatedProduct.id);
        return [updatedProduct, ...remaining];
      });
      setMessage(selectedProductId ? 'Product updated successfully.' : 'Product created successfully.');
      resetForm();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(productId) {
    if (!window.confirm('Delete this product?')) {
      return;
    }

    try {
      await deleteProduct(productId);
      setProducts((current) => current.filter((item) => item.id !== productId));
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Failed to delete product.');
    }
  }

  if (loading) {
    return <LoadingScreen label="Loading admin products" />;
  }

  return (
    <div className="space-y-8">
      <SectionHeading
        eyebrow="Product management"
        title="Create and manage catalog products."
        description="Admin CRUD for Week 1 plus structure for future inventory and seller workflows."
      />

      {error ? <div className="rounded-[28px] border border-red-200 bg-red-50 p-5 text-sm text-red-700">{error}</div> : null}
      {message ? <div className="rounded-[28px] border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-800">{message}</div> : null}

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <form onSubmit={handleSubmit} className="rounded-[28px] border border-line bg-white/85 p-6 shadow-soft">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.26em] text-teal-700">
                {selectedProductId ? 'Edit product' : 'Create product'}
              </p>
              <p className="mt-2 text-sm text-slate-500">Use newline inputs for images and variants.</p>
            </div>
            {selectedProductId ? (
              <Button type="button" variant="secondary" onClick={resetForm}>
                Cancel edit
              </Button>
            ) : null}
          </div>

          <div className="mt-5 grid gap-4">
            {[
              { name: 'title', label: 'Title', type: 'text' },
              { name: 'slug', label: 'Slug', type: 'text' },
              { name: 'basePrice', label: 'Base price', type: 'number' },
              { name: 'thumbnail', label: 'Thumbnail URL', type: 'text' },
            ].map((field) => (
              <label key={field.name} className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">{field.label}</span>
                <input
                  name={field.name}
                  type={field.type}
                  value={form[field.name]}
                  onChange={handleChange}
                  className="w-full rounded-2xl border border-line bg-paper px-4 py-3 outline-none transition focus:border-teal-500"
                  required={field.name !== 'thumbnail'}
                />
              </label>
            ))}

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Category</span>
              <select
                name="categoryId"
                value={form.categoryId}
                onChange={handleChange}
                className="w-full rounded-2xl border border-line bg-paper px-4 py-3 outline-none transition focus:border-teal-500"
                required
              >
                <option value="">Select a category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Description</span>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={4}
                className="w-full rounded-2xl border border-line bg-paper px-4 py-3 outline-none transition focus:border-teal-500"
                required
              />
            </label>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="flex items-center gap-3 rounded-2xl border border-line bg-paper px-4 py-3">
                <input
                  name="customizable"
                  type="checkbox"
                  checked={form.customizable}
                  onChange={handleChange}
                  className="h-4 w-4 accent-teal-700"
                />
                <span className="text-sm font-medium text-slate-700">Customizable</span>
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">Status</span>
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className="w-full rounded-2xl border border-line bg-paper px-4 py-3 outline-none transition focus:border-teal-500"
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="DRAFT">DRAFT</option>
                  <option value="ARCHIVED">ARCHIVED</option>
                </select>
              </label>
            </div>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Images</span>
              <textarea
                name="imagesInput"
                value={form.imagesInput}
                onChange={handleChange}
                rows={3}
                placeholder="url|alt text one per line"
                className="w-full rounded-2xl border border-line bg-paper px-4 py-3 text-sm outline-none transition focus:border-teal-500"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Variants</span>
              <textarea
                name="variantsInput"
                value={form.variantsInput}
                onChange={handleChange}
                rows={3}
                placeholder="label|priceDelta|sku one per line"
                className="w-full rounded-2xl border border-line bg-paper px-4 py-3 text-sm outline-none transition focus:border-teal-500"
              />
            </label>
          </div>

          <Button type="submit" className="mt-5 w-full" disabled={saving}>
            {saving ? 'Saving...' : selectedProductId ? 'Update product' : 'Create product'}
          </Button>
        </form>

        <section className="rounded-[28px] border border-line bg-white/85 p-6 shadow-soft">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.26em] text-teal-700">Products</p>
              <p className="mt-2 text-sm text-slate-500">Click edit to load a product into the form.</p>
            </div>
          </div>

          <div className="mt-5 grid gap-4">
            {products.map((product) => (
              <article key={product.id} className="rounded-3xl border border-line bg-paper p-4">
                <div className="flex gap-4">
                  <img
                    src={product.thumbnail || product.imageUrl || 'https://placehold.co/240x180/f1f5f9/334155?text=Product'}
                    alt={product.title}
                    className="h-24 w-24 rounded-2xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-base font-semibold text-slate-900">{product.title}</p>
                        <p className="mt-1 text-sm text-slate-600">{product.category?.name}</p>
                      </div>
                      <p className="text-sm font-semibold text-teal-700">{formatPrice(product.basePrice)}</p>
                    </div>

                    <p className="mt-2 max-h-12 overflow-hidden text-sm leading-6 text-slate-600">
                      {product.description}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-3">
                      <Button type="button" variant="secondary" size="sm" onClick={() => setSelectedProductId(product.id)}>
                        Edit
                      </Button>
                      <Button type="button" variant="ghost" size="sm" onClick={() => handleDelete(product.id)}>
                        Delete
                      </Button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
