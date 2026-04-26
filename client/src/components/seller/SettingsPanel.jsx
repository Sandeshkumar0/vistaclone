import React from 'react';

export default function SettingsPanel() {
  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">Settings</h2>
      <div className="flex gap-6">
        <div className="w-64 shrink-0">
          <nav className="flex flex-col gap-2">
            {['Store Info', 'Payment', 'Delivery', 'Tax', 'Notifications', 'Account'].map(tab => (
              <button key={tab} className="text-left px-4 py-2.5 rounded-lg hover:bg-slate-100 font-medium text-slate-600 transition">
                {tab}
              </button>
            ))}
          </nav>
        </div>
        <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Store Information</h3>
          <div className="space-y-4 max-w-lg">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Store Name</label>
              <input type="text" className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500" defaultValue="PrintShop" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Contact Email</label>
              <input type="email" className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500" defaultValue="seller@printshop.com" />
            </div>
            <button className="px-6 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition">Save Changes</button>
          </div>
        </div>
      </div>
    </div>
  );
}
