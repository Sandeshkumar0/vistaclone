import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import DashboardHome from '../components/seller/DashboardHome';
import ProductList from '../components/seller/ProductList';
import AddProductForm from '../components/seller/AddProductForm';
import CategoryManager from '../components/seller/CategoryManager';
import TemplateManager from '../components/seller/TemplateManager';
import OrdersTable from '../components/seller/OrdersTable';
import AnalyticsPanel from '../components/seller/AnalyticsPanel';
import SettingsPanel from '../components/seller/SettingsPanel';
import { useNavigate } from 'react-router-dom';
import { getSellerNotifications, getUnreadSellerCount, markSellerNotificationsRead } from '../utils/sellerNotifications';

export default function SellerDashboard() {
  useDocumentTitle('Seller Dashboard | VistaPrint Clone');
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [editingProduct, setEditingProduct] = useState(null);
  const [showSettingsDropdown, setShowSettingsDropdown] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'products', label: 'Products' },
    { id: 'categories', label: 'Categories' },
    { id: 'templates', label: 'Templates' },
    { id: 'orders', label: 'Orders' },
    { id: 'analytics', label: 'Analytics' }
  ];

  const handleLogout = () => {
    if (logout) {
      logout();
      navigate('/login');
    }
  };

  useEffect(() => {
    setNotifications(getSellerNotifications());
    setUnreadCount(getUnreadSellerCount());
  }, []);

  const toggleNotifications = () => {
    const nextOpen = !notificationsOpen;
    setNotificationsOpen(nextOpen);
    if (nextOpen) {
      const updated = markSellerNotificationsRead();
      setNotifications(updated);
      setUnreadCount(0);
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <DashboardHome />;
      case 'products': return <ProductList onAdd={() => { setEditingProduct(null); setActiveTab('add-product'); }} onEdit={(prod) => { setEditingProduct(prod); setActiveTab('add-product'); }} />;
      case 'add-product': return <AddProductForm product={editingProduct} onCancel={() => setActiveTab('products')} onSave={() => setActiveTab('products')} />;
      case 'categories': return <CategoryManager />;
      case 'templates': return <TemplateManager />;
      case 'orders': return <OrdersTable />;
      case 'analytics': return <AnalyticsPanel />;
      case 'settings': return <SettingsPanel />;
      default: return <DashboardHome />;
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-slate-50 via-slate-100 to-sky-50 font-sans">
      {/* Top Navbar */}
      <header className="bg-slate-50/90 text-slate-900 h-20 flex items-center px-8 justify-between shrink-0 shadow-sm border-b border-slate-200/70 relative z-50 backdrop-blur">
        {/* SmartPrint Logo */}
        <div className="flex items-center w-[250px]">
          <img src="/smartprint-logo.png" alt="SmartPrint" className="h-10 object-contain" />
        </div>

        {/* Center Nav */}
        <nav className="hidden lg:flex items-center justify-center gap-6 h-full flex-1">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`px-3 py-7 transition font-medium text-base border-b-2 ${
                activeTab === item.id || (activeTab === 'add-product' && item.id === 'products')
                  ? 'border-blue-600 text-slate-900' 
                  : 'border-transparent text-slate-600 hover:border-slate-900 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center justify-end gap-6 w-[250px]">
          <div className="relative">
            <button
              onClick={toggleNotifications}
              className="relative text-slate-600 hover:text-slate-900 transition"
            >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path></svg>
            {unreadCount ? (
              <span className="absolute -top-1 -right-1 min-w-[18px] px-1.5 h-[18px] bg-rose-500 text-white text-[10px] font-semibold rounded-full flex items-center justify-center border-2 border-white">
                {unreadCount}
              </span>
            ) : null}
            </button>
            {notificationsOpen ? (
              <div className="absolute right-0 mt-3 w-80 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Notifications</p>
                <div className="mt-3 space-y-3 max-h-[280px] overflow-auto">
                  {notifications.length ? (
                    notifications.map((note) => (
                      <div key={note.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                        <p className="text-sm font-semibold text-slate-900">{note.title}</p>
                        <p className="mt-1 text-xs text-slate-600">{note.message}</p>
                        <p className="mt-2 text-[11px] text-slate-400">{new Date(note.createdAt).toLocaleString('en-IN')}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-slate-500">No notifications yet.</p>
                  )}
                </div>
              </div>
            ) : null}
          </div>
          
          <div className="relative">
            <button 
              onClick={() => setShowSettingsDropdown(!showSettingsDropdown)}
              className="flex items-center gap-3 hover:bg-slate-100 px-3 py-2 rounded-lg transition"
            >
              <div className="w-10 h-10 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-lg">
                {user?.name?.[0] || 'S'}
              </div>
              <div className="hidden sm:flex flex-col text-left">
                <span className="text-sm font-semibold text-slate-900">{user?.name || 'Seller'}</span>
                <span className="text-xs text-slate-500">Settings ▼</span>
              </div>
            </button>

            {/* Settings & Logout Dropdown */}
            {showSettingsDropdown && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-200 py-2 text-slate-700 font-medium">
                <button 
                  onClick={() => { setActiveTab('settings'); setShowSettingsDropdown(false); }}
                  className="w-full text-left px-5 py-3 hover:bg-slate-50 flex items-center gap-3 transition"
                >
                  <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path></svg>
                  Account Settings
                </button>
                <div className="h-px bg-slate-100 my-1 mx-4"></div>
                <button 
                  onClick={handleLogout}
                  className="w-full text-left px-5 py-3 hover:bg-rose-50 text-rose-600 flex items-center gap-3 transition"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
                  Log out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Dynamic header title similar to old sidebar */}
        <div className="bg-slate-50/95 border-b border-slate-200/70 py-4 px-8 flex items-center justify-between shadow-sm z-10 backdrop-blur">
          <h1 className="text-2xl font-bold text-slate-800 capitalize tracking-tight">
            {activeTab.replace('-', ' ')}
          </h1>
          <span className="text-sm font-medium text-slate-500">
            Welcome back, {user?.name || 'Seller'}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-6 sm:p-8">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}
