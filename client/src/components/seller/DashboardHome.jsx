import React, { useState, useEffect } from 'react';
import { getSellerOrders } from '../../services/orderService';

export default function DashboardHome() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    let active = true;
    async function fetchOrders() {
      try {
        const data = await getSellerOrders();
        if (active) {
          setOrders(data.orders || []);
        }
      } catch (err) {
        console.error('Failed to load orders', err);
      }
    }
    fetchOrders();
    return () => { active = false; };
  }, []);

  const dummyData = [
    { id: '#ORD-1001', customer: { name: 'Amit Sharma' }, product: { title: 'Standard Visiting Cards' }, totalAmount: 450, status: 'PENDING' },
    { id: '#ORD-1002', customer: { name: 'Amit Sharma' }, product: { title: 'Standard Visiting Cards' }, totalAmount: 450, status: 'PENDING' },
    { id: '#ORD-1003', customer: { name: 'Amit Sharma' }, product: { title: 'Standard Visiting Cards' }, totalAmount: 450, status: 'PENDING' },
    { id: '#ORD-1004', customer: { name: 'Amit Sharma' }, product: { title: 'Standard Visiting Cards' }, totalAmount: 450, status: 'PENDING' },
    { id: '#ORD-1005', customer: { name: 'Amit Sharma' }, product: { title: 'Standard Visiting Cards' }, totalAmount: 450, status: 'PENDING' }
  ];

  const displayOrders = [...orders.slice(0, 5)];
  if (displayOrders.length < 5) {
    const padCount = 5 - displayOrders.length;
    displayOrders.push(...dummyData.slice(0, padCount));
  }

  const metrics = [
    { label: 'Total Products', value: '24', icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10', color: 'bg-indigo-100 text-indigo-600' },
    { label: 'Total Orders', value: '1,284', icon: 'M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z', color: 'bg-amber-100 text-amber-600' },
    { label: 'Monthly Revenue', value: '₹45,200', icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z', color: 'bg-emerald-100 text-emerald-600' },
    { label: 'Top Selling Product', value: 'Glossy Cards', icon: 'M13 7h8m0 0v8m0-8l-8 8-4-4-6 6', color: 'bg-sky-100 text-sky-600' },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric, i) => (
          <div key={i} className="bg-white rounded-[20px] p-6 border border-slate-100 shadow-sm flex items-center gap-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${metric.color}`}>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={metric.icon}></path>
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">{metric.label}</p>
              <h3 className="text-2xl font-bold text-slate-800 mt-1">{metric.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-[24px] border border-slate-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-slate-800">Recent Orders</h3>
            <button className="text-sm font-medium text-blue-600 hover:underline">View All</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 border-y border-slate-100 text-slate-500 uppercase text-[11px] font-semibold tracking-wider">
                <tr>
                  <th className="px-4 py-3">Order ID</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {displayOrders.map((order, idx) => {
                  const isDummy = order.id.toString().startsWith('#ORD');
                  const orderId = isDummy ? order.id : `#${order.id.substring(0, 8).toUpperCase()}`;
                  const customerName = order.customer?.name || order.shippingName || 'Guest';
                  const productTitle = order.product?.title || order.product?.name || 'Custom Product';
                  const amount = Number(order.totalAmount).toLocaleString();
                  const status = order.status || 'Pending';
                  const date = order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'Today';

                  return (
                    <tr key={order.id || idx} className="hover:bg-slate-50/50 transition">
                      <td className="px-4 py-4 font-medium text-slate-900">{orderId}</td>
                      <td className="px-4 py-4">{customerName}</td>
                      <td className="px-4 py-4">{productTitle}</td>
                      <td className="px-4 py-4 font-medium">₹{amount}</td>
                      <td className="px-4 py-4">
                        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700">
                          {status.charAt(0).toUpperCase() + status.slice(1).toLowerCase()}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right">{date}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-[24px] border border-slate-100 shadow-sm p-6">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Quick Actions</h3>
          <div className="space-y-3">
            <button className="w-full flex items-center justify-between p-4 rounded-xl border border-slate-200 hover:border-blue-500 hover:shadow-md transition bg-slate-50/50 hover:bg-white group">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
                </div>
                <div className="text-left">
                  <p className="font-semibold text-slate-800 group-hover:text-blue-600 transition">Add Product</p>
                  <p className="text-xs text-slate-500">Create a new listing</p>
                </div>
              </div>
              <svg className="w-5 h-5 text-slate-400 group-hover:text-blue-500 transition translate-x-0 group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path></svg>
            </button>
            <button className="w-full flex items-center justify-between p-4 rounded-xl border border-slate-200 hover:border-indigo-500 hover:shadow-md transition bg-slate-50/50 hover:bg-white group">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                </div>
                <div className="text-left">
                  <p className="font-semibold text-slate-800 group-hover:text-indigo-600 transition">Add Template</p>
                  <p className="text-xs text-slate-500">Upload design templates</p>
                </div>
              </div>
              <svg className="w-5 h-5 text-slate-400 group-hover:text-indigo-500 transition translate-x-0 group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path></svg>
            </button>
            <button className="w-full flex items-center justify-between p-4 rounded-xl border border-slate-200 hover:border-emerald-500 hover:shadow-md transition bg-slate-50/50 hover:bg-white group">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"></path></svg>
                </div>
                <div className="text-left">
                  <p className="font-semibold text-slate-800 group-hover:text-emerald-600 transition">Add Category</p>
                  <p className="text-xs text-slate-500">Organize your products</p>
                </div>
              </div>
              <svg className="w-5 h-5 text-slate-400 group-hover:text-emerald-500 transition translate-x-0 group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path></svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
