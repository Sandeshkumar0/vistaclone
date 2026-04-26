import React from 'react';

export default function CategoryManager() {
  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Categories</h2>
          <p className="text-sm text-slate-500 mt-1">Manage product categories and groupings.</p>
        </div>
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-medium flex items-center gap-2 transition">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
          Add Category
        </button>
      </div>
      <div className="p-10 text-center bg-white rounded-2xl border border-slate-200 shadow-sm text-slate-500">
        Category Grid will load here. (Data dynamically fetched from DB)
      </div>
    </div>
  );
}
