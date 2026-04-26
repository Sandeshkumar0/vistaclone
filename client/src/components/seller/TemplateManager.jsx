import React, { useState } from 'react';
import { openCanvaDesign } from '../../services/canvaService';
import useCanvaConfig from '../../hooks/useCanvaConfig';

export default function TemplateManager() {
  const [toastMsg, setToastMsg] = useState('');
  const { loading: canvaLoading, enabled: canvaEnabled } = useCanvaConfig();
  
  const dummyTemplates = [
    { id: 1, name: 'Corporate Business Card', category: 'Visiting Cards', status: 'Active', fields: 5 },
    { id: 2, name: 'Minimalist Poster', category: 'Posters', status: 'Draft', fields: 2 },
    { id: 3, name: 'Modern Cap Design', category: 'Caps', status: 'Active', fields: 1 },
    { id: 4, name: 'Elegant Mug', category: 'Mugs', status: 'Active', fields: 3 },
  ];

  const handleAddTemplate = async () => {
    if (canvaLoading) {
      setToastMsg('Checking Canva settings from the backend...');
      setTimeout(() => setToastMsg(''), 3000);
      return;
    }

    if (!canvaEnabled) {
      setToastMsg('Canva is not configured on the server yet.');
      setTimeout(() => setToastMsg(''), 3000);
      return;
    }

    try {
      await openCanvaDesign({
        productType: 'POSTER',
        title: 'Seller template creator',
        onDesignPublish: () => {
          setToastMsg('Canva template published.');
          setTimeout(() => setToastMsg(''), 3000);
        },
      });
    } catch {
      setToastMsg('Opening Canva Template Creator failed.');
      setTimeout(() => setToastMsg(''), 3000);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 relative">
      {toastMsg && (
        <div className="absolute top-0 right-0 bg-slate-800 text-white px-4 py-2 rounded-lg text-sm shadow-lg z-50">
          {toastMsg}
        </div>
      )}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Templates</h2>
          <p className="text-sm text-slate-500 mt-1">Upload and manage design templates.</p>
        </div>
        <button onClick={handleAddTemplate} className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-medium flex items-center gap-2 transition">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
          Add Template
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {dummyTemplates.map(template => (
          <div key={template.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition">
            <div className="h-40 bg-slate-100 flex items-center justify-center relative group">
               <span className="text-slate-400 font-medium">Preview Image</span>
               <div className="absolute inset-0 bg-slate-900/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                  <button className="px-4 py-2 bg-white text-slate-900 rounded-lg font-semibold text-sm">Edit Design</button>
               </div>
            </div>
            <div className="p-5 flex flex-col flex-1">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-slate-800">{template.name}</h3>
                <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-1 rounded-full ${template.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                  {template.status}
                </span>
              </div>
              <p className="text-sm text-slate-500 mb-4">{template.category} • {template.fields} Editable Fields</p>
              
              <div className="mt-auto flex gap-2">
                <button className="flex-1 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50">Settings</button>
                <button className="p-2 border border-rose-200 text-rose-600 rounded-lg hover:bg-rose-50">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
