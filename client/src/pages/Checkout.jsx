import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import LoadingScreen from '../common/LoadingScreen';
import SectionHeading from '../common/SectionHeading';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { formatPrice } from '../utils/formatPrice';
import { useCartStore } from '../store/cartStore';
import { placeCheckoutOrder } from '../services/orderService';
import { getCartTotals } from '../utils/cartPricing';
import { addSellerNotification } from '../utils/sellerNotifications';

export default function Checkout() {
  useDocumentTitle('Checkout');
  const navigate = useNavigate();
  const cart = useCartStore((state) => state.cart);
  const loading = useCartStore((state) => state.loading);
  const error = useCartStore((state) => state.error);
  const loadCart = useCartStore((state) => state.loadCart);
  const clearCart = useCartStore((state) => state.clearCart);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const [placeError, setPlaceError] = useState('');
  const totals = getCartTotals(cart);
  const [form, setForm] = useState({
    shippingName: '',
    shippingEmail: '',
    shippingPhone: '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
    notes: '',
  });

  useEffect(() => {
    loadCart().catch(() => {});
  }, [loadCart]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handlePlaceOrder() {
    setSubmitting(true);
    setSuccess('');
    setPlaceError('');

    // Razorpay Integration Placeholder
    // You can get your Razorpay Key at https://dashboard.razorpay.com/app/keys
    const RAZORPAY_KEY = 'rzp_test_placeholder';

    try {
      // Step 1: Open Razorpay (Simulated if using placeholder)
      if (RAZORPAY_KEY === 'rzp_test_placeholder') {
        const confirmPayment = window.confirm('Proceed with simulated Razorpay payment for ' + formatPrice(totals.total) + '?');
        if (!confirmPayment) throw new Error('Payment cancelled by user.');
      } else {
        // Real implementation would load script and open modal
        console.log('Would open Razorpay for key:', RAZORPAY_KEY);
      }

      await placeCheckoutOrder({
        shippingName: form.shippingName,
        shippingEmail: form.shippingEmail,
        shippingPhone: form.shippingPhone,
        shippingAddress: {
          line1: form.line1,
          line2: form.line2,
          city: form.city,
          state: form.state,
          postalCode: form.postalCode,
          country: form.country,
        },
        notes: form.notes,
        paymentProvider: 'RAZORPAY',
        paymentStatus: 'PAID', // Set to paid after success
      });

      addSellerNotification({
        title: 'New paid order',
        message: `Customer placed a paid order totaling ${formatPrice(totals.total)}.`
      });

      await clearCart();
      setSuccess('Order placed successfully. Your seller can now see the order in the dashboard.');
      navigate('/orders');
    } catch (placeOrderError) {
      setPlaceError(placeOrderError.response?.data?.message || placeOrderError.message || 'Failed to place order.');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading && !cart) {
    return <LoadingScreen label="Loading checkout" />;
  }

  if (!cart) {
    return (
      <div className="rounded-[28px] border border-dashed border-line bg-white/70 p-8 text-sm text-slate-600">
        Your cart is empty. Add a product to continue to checkout.
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <SectionHeading
        eyebrow="Checkout"
        title="Shipping and order review."
        description="Payment is intentionally left open for later, but the checkout structure is ready."
        action={
          <Button as={Link} to="/cart" variant="secondary">
            Back to cart
          </Button>
        }
      />

      {error ? <div className="rounded-[28px] border border-red-200 bg-red-50 p-5 text-sm text-red-700">{error}</div> : null}

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <section className="rounded-[28px] border border-line bg-white/85 p-6 shadow-soft">
          <p className="text-sm font-semibold uppercase tracking-[0.26em] text-teal-700">Shipping form</p>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <input name="shippingName" value={form.shippingName} onChange={handleChange} className="rounded-2xl border border-line bg-paper px-4 py-3 outline-none" placeholder="Full name" />
            <input name="shippingPhone" value={form.shippingPhone} onChange={handleChange} className="rounded-2xl border border-line bg-paper px-4 py-3 outline-none" placeholder="Phone number" />
            <input name="shippingEmail" value={form.shippingEmail} onChange={handleChange} className="rounded-2xl border border-line bg-paper px-4 py-3 outline-none md:col-span-2" placeholder="Email address" />
            <input name="line1" value={form.line1} onChange={handleChange} className="rounded-2xl border border-line bg-paper px-4 py-3 outline-none md:col-span-2" placeholder="Address line 1" />
            <input name="line2" value={form.line2} onChange={handleChange} className="rounded-2xl border border-line bg-paper px-4 py-3 outline-none md:col-span-2" placeholder="Address line 2" />
            <input name="city" value={form.city} onChange={handleChange} className="rounded-2xl border border-line bg-paper px-4 py-3 outline-none" placeholder="City" />
            <input name="state" value={form.state} onChange={handleChange} className="rounded-2xl border border-line bg-paper px-4 py-3 outline-none" placeholder="State" />
            <input name="postalCode" value={form.postalCode} onChange={handleChange} className="rounded-2xl border border-line bg-paper px-4 py-3 outline-none" placeholder="Postal code" />
            <input name="country" value={form.country} onChange={handleChange} className="rounded-2xl border border-line bg-paper px-4 py-3 outline-none" placeholder="Country" />
            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              rows={4}
              className="rounded-2xl border border-line bg-paper px-4 py-3 outline-none md:col-span-2"
              placeholder="Order notes"
            />
          </div>

          <div className="mt-6 rounded-3xl border border-dashed border-line bg-paper p-5">
            <p className="text-sm font-semibold text-slate-900">Payment placeholder</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Payment gateway integration can connect here later. For now, this page prepares the checkout flow.
            </p>
          </div>
        </section>

        <aside className="h-fit rounded-[28px] border border-line bg-white/85 p-6 shadow-soft">
          <p className="text-sm font-semibold uppercase tracking-[0.26em] text-teal-700">Order summary</p>
          <div className="mt-4 space-y-3 text-sm text-slate-600">
            <div className="flex items-center justify-between">
              <span>Items</span>
              <span>{cart.items?.length || 0}</span>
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

          {success ? <p className="mt-4 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{success}</p> : null}
          {placeError ? <p className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{placeError}</p> : null}
          <Button className="mt-6 w-full" onClick={handlePlaceOrder} disabled={submitting}>
            {submitting ? 'Placing order...' : 'Place order'}
          </Button>
        </aside>
      </div>
    </div>
  );
}
