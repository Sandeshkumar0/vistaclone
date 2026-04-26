import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/Button';
import LoadingScreen from '../common/LoadingScreen';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { getAdminOrders } from '../services/adminService';
import { formatPrice } from '../utils/formatPrice';

export default function AdminOrders() {
  useDocumentTitle('Platform Orders');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadOrders() {
      try {
        const data = await getAdminOrders();
        if (active) {
          setOrders(data.orders || []);
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || 'Failed to load platform orders.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadOrders();
    return () => { active = false; };
  }, []);

  if (loading) {
    return <LoadingScreen label="Loading platform orders" />;
  }

  return (
    <div className="space-y-10">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-slate-400">Order Management</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-950">Platform Orders.</h1>
        <p className="mt-3 text-base text-slate-600">Review and manage all customer orders across the platform.</p>
      </div>

      {error ? (
        <div className="rounded-[28px] border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">{error}</div>
      ) : null}

      <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left">
          <thead className="border-b border-slate-100 bg-slate-50">
            <tr>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-400">Order ID</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-400">Customer</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-400">Total</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-400">Status</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-400">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.map((order) => (
              <tr key={order.id} className="hover:bg-slate-50/50 transition">
                <td className="px-6 py-5 text-sm font-bold text-slate-950">#{order.id.slice(-8).toUpperCase()}</td>
                <td className="px-6 py-5">
                  <p className="text-sm font-bold text-slate-950">{order.customer?.name || 'Guest'}</p>
                  <p className="text-xs text-slate-500">{order.customer?.email}</p>
                </td>
                <td className="px-6 py-5 text-sm font-bold text-slate-950">{formatPrice(order.totalAmount)}</td>
                <td className="px-6 py-5">
                  <span className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase ${
                    order.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-700' : 
                    order.status === 'PENDING' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {order.status}
                  </span>
                </td>
                <td className="px-6 py-5 text-sm text-slate-500">{new Date(order.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
            {!orders.length && (
              <tr>
                <td colSpan="5" className="px-6 py-12 text-center text-sm text-slate-500">No orders found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
