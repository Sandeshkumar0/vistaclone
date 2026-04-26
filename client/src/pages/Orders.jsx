import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/Button';
import LoadingScreen from '../common/LoadingScreen';
import SectionHeading from '../common/SectionHeading';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { getMyOrders } from '../services/orderService';
import { formatPrice } from '../utils/formatPrice';

function StatusBadge({ status }) {
  const colors = {
    PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
    PROCESSING: 'bg-sky-50 text-sky-700 border-sky-200',
    SHIPPED: 'bg-violet-50 text-violet-700 border-violet-200',
    COMPLETED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    CANCELLED: 'bg-rose-50 text-rose-700 border-rose-200',
  };

  return (
    <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${colors[status] || colors.PENDING}`}>
      {status}
    </span>
  );
}

export default function Orders() {
  useDocumentTitle('My Orders');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const data = await getMyOrders();
        if (active) {
          setOrders(data.orders || []);
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.response?.data?.message || 'Failed to load orders.');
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
  }, []);

  if (loading) {
    return <LoadingScreen label="Loading orders" />;
  }

  return (
    <div className="space-y-8">
      <SectionHeading
        eyebrow="Orders"
        title="Your placed orders"
        description="Track what you ordered, see the assigned seller, and follow the order status."
        action={
          <Button as={Link} to="/products" variant="secondary">
            Continue shopping
          </Button>
        }
      />

      {error ? <div className="rounded-[28px] border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">{error}</div> : null}

      <div className="grid gap-5">
        {orders.length ? (
          orders.map((order) => (
            <article key={order.id} className="grid gap-4 rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_12px_30px_rgba(15,23,42,0.05)] lg:grid-cols-[160px_1fr_auto]">
              <img
                src={order.previewImage || order.product?.thumbnail || 'https://placehold.co/1200x800/f1f5f9/334155?text=Order'}
                alt={order.product?.title || 'Order'}
                className="h-36 w-full rounded-[22px] object-cover"
              />
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <p className="text-lg font-semibold text-slate-950">{order.product?.title || 'Product'}</p>
                  <StatusBadge status={order.status} />
                </div>
                <p className="mt-2 text-sm text-slate-600">Seller: {order.seller?.name || 'Seller'}</p>
                <p className="mt-2 text-sm text-slate-600">Design: {order.designId ? 'Attached' : 'Default template'}</p>
                <p className="mt-2 text-sm text-slate-700">
                  Qty {order.quantity} | {formatPrice(order.totalAmount)}
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  Delivery to {order.shippingAddress?.city}, {order.shippingAddress?.state}
                </p>
              </div>
              <div className="flex flex-col justify-between gap-3">
                <div className="rounded-[20px] bg-slate-50 px-4 py-3 text-sm text-slate-600">
                  Payment: {order.paymentStatus}
                </div>
                <Button
                  as={Link}
                  to={`/editor/${order.productId}`}
                  state={{
                    product: order.product,
                    selectedTemplate: {
                      title: order.product?.title || 'Reorder',
                      image: order.previewImage || order.product?.thumbnail || order.product?.imageUrl || '',
                    },
                  }}
                  variant="secondary"
                >
                  Reorder
                </Button>
              </div>
            </article>
          ))
        ) : (
          <div className="rounded-[28px] border border-dashed border-slate-300 bg-white p-8 text-sm text-slate-600">
            No orders yet. Place one from checkout to see it here.
          </div>
        )}
      </div>
    </div>
  );
}
