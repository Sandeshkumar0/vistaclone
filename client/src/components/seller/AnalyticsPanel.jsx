import React from 'react';

export default function AnalyticsPanel() {
  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">Analytics</h2>
      <div className="grid grid-cols-4 gap-6">
        {['This Month Revenue', 'Total Orders', 'Avg Order Value', 'Repeat Customers'].map(title => (
          <div key={title} className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm">
            <h4 className="text-sm text-slate-500 font-medium mb-2">{title}</h4>
            <div className="text-2xl font-bold text-slate-800">...</div>
          </div>
        ))}
      </div>
      <div className="p-10 text-center bg-white rounded-2xl border border-slate-200 shadow-sm text-slate-500 min-h-[300px] flex items-center justify-center">
        Revenue Chart (Recharts) will load here.
      </div>
    </div>
  );
}
