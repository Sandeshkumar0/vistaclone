import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/Button';
import LoadingScreen from '../common/LoadingScreen';
import SectionHeading from '../common/SectionHeading';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { formatPrice } from '../utils/formatPrice';
import { useCartStore } from '../store/cartStore';
import { getCartTotals, getItemPricing } from '../utils/cartPricing';

export default function Cart() {
  useDocumentTitle('Cart');
  const cart = useCartStore((state) => state.cart);
  const loading = useCartStore((state) => state.loading);
  const error = useCartStore((state) => state.error);
  const loadCart = useCartStore((state) => state.loadCart);
  const updateItem = useCartStore((state) => state.updateItem);
  const removeItem = useCartStore((state) => state.removeItem);
  const totals = getCartTotals(cart);

  useEffect(() => {
    loadCart().catch(() => {});
  }, [loadCart]);

  if (loading && !cart) {
    return <LoadingScreen label="Loading cart" />;
  }

  return (
    <div className="space-y-8">
      <SectionHeading
        eyebrow="Cart"
        title="Your selected products."
        description="Review items, update quantities, and move to checkout preparation."
        action={
          <Button as={Link} to="/products" variant="secondary">
            Continue shopping
          </Button>
        }
      />

      {error ? <div className="rounded-[28px] border border-red-200 bg-red-50 p-5 text-sm text-red-700">{error}</div> : null}

      {cart?.items?.length ? (
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-4">
            {cart.items.map((item) => (
              (() => {
                const pricing = getItemPricing(item);
                return (
              <article key={item.id} className="rounded-[28px] border border-line bg-white/85 p-5 shadow-soft">
                <div className="flex gap-4">
                  <img
                    src={item.product?.thumbnail || item.product?.imageUrl || 'https://placehold.co/240x180/f1f5f9/334155?text=Preview'}
                    alt={item.product?.title || item.product?.name}
                    className="h-28 w-28 rounded-2xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-lg font-semibold text-slate-900">{item.product?.title || item.product?.name}</p>
                        <p className="mt-1 text-sm text-slate-600">
                          {item.variant?.label || 'Standard'} {item.designId ? '• Custom design attached' : ''}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-slate-400 line-through">{formatPrice(pricing.baseLine)}</p>
                        <p className="text-lg font-semibold text-slate-900">{formatPrice(pricing.discountedLine)}</p>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <label className="flex items-center gap-2 text-sm text-slate-600">
                        Qty
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(event) => updateItem(item.id, { quantity: Number(event.target.value) || 1 })}
                          className="w-20 rounded-xl border border-line bg-paper px-3 py-2 outline-none"
                        />
                      </label>

                      <Button
                        variant="ghost"
                        onClick={() => removeItem(item.id)}
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                </div>
              </article>
                );
              })()
            ))}
          </div>

          <aside className="h-fit rounded-[28px] border border-line bg-white/85 p-5 shadow-soft">
            <p className="text-sm font-semibold uppercase tracking-[0.26em] text-teal-700">Summary</p>
            <div className="mt-4 space-y-3 text-sm text-slate-600">
              <div className="flex items-center justify-between">
                <span>Items</span>
                <span>{cart.items.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Subtotal</span>
                <span className="font-medium text-slate-900">{formatPrice(totals.baseSubtotal)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Discount</span>
                <span className="font-medium text-emerald-700">- {formatPrice(totals.discountTotal)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Shipping</span>
                <span className="font-medium text-slate-900">{formatPrice(totals.shipping)}</span>
              </div>
              <div className="flex items-center justify-between border-t border-slate-200 pt-3">
                <span className="font-semibold text-slate-900">Total</span>
                <span className="font-semibold text-slate-900">{formatPrice(totals.total)}</span>
              </div>
            </div>

            <Button as={Link} to="/checkout" className="mt-6 w-full">
              Proceed to checkout
            </Button>
          </aside>
        </div>
      ) : (
        <div className="rounded-[28px] border border-dashed border-line bg-white/70 p-8 text-sm text-slate-600">
          Your cart is empty. Add a product from the editor to continue.
        </div>
      )}
    </div>
  );
}
