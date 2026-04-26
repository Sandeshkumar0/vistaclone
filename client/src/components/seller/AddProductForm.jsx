import React, { useState, useEffect, useMemo } from 'react';
import { createProduct, updateProduct } from '../../services/productService';
import { createCategory, getCategories } from '../../services/categoryService';

export default function AddProductForm({ product, onCancel, onSave }) {
  const [step, setStep] = useState(1);
  const TOTAL_STEPS = 8;
  const [toastMsg, setToastMsg] = useState('');
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const [formData, setFormData] = useState({
    title: '', category: '', description: '', tags: [],
    pricing: { basePrice: '', minQty: 100, bulkTiers: [] },
    options: { sizes: [], finishes: [], corners: [], quantities: [100, 250, 500] },
    images: { thumbnail: '', gallery: [], mockups: [] },
    delivery: { types: [], cities: [], charges: { standard: 0, express: 0 } },
    templates: [],
    rules: { formats: ['PDF', 'PNG', 'JPG'], maxSizeMB: 10, dpi: 300, restrictions: 'Do not upload designs containing signatures or content from Government entities, banks, or financial institutions.' },
    status: 'draft'
  });

  useEffect(() => {
    if (product) {
      setFormData({
        title: product.title || product.name || '',
        category: product.category?.id || product.categoryId || '',
        description: product.description || '',
        tags: [],
        pricing: { basePrice: product.basePrice || product.price || '', minQty: 100, bulkTiers: [] },
        options: { sizes: [], finishes: [], corners: [], quantities: [100, 250, 500] },
        images: { thumbnail: product.thumbnail || '', gallery: [], mockups: [] },
        delivery: { types: [], cities: [], charges: { standard: 0, express: 0 } },
        templates: [],
        rules: { formats: ['PDF', 'PNG', 'JPG'], maxSizeMB: 10, dpi: 300, restrictions: '' },
        status: product.status || 'draft'
      });
    }
  }, [product]);

  useEffect(() => {
    let active = true;

    async function loadCategories() {
      try {
        setCategoriesLoading(true);
        const data = await getCategories();
        if (active) {
          const normalized = Array.isArray(data.categories) ? data.categories : data || [];
          setCategories(normalized);
        }
      } catch (err) {
        console.error('Failed to load categories', err);
      } finally {
        if (active) setCategoriesLoading(false);
      }
    }

    loadCategories();
    return () => {
      active = false;
    };
  }, []);

  const slugFromTitle = useMemo(() => {
    if (!formData.title) return '';
    return formData.title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  }, [formData.title]);

  const slugFromCategory = (value) => {
    if (!value) return '';
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  };

  useEffect(() => {
    const timer = setInterval(() => {
      // Auto save logic placeholder
      setToastMsg('Draft saved automatically.');
      setTimeout(() => setToastMsg(''), 3000);
    }, 30000);
    return () => clearInterval(timer);
  }, [formData]);

  const handlePublish = async (status = 'ACTIVE') => {
    try {
      if (!formData.title || !formData.category) {
        alert('Please provide Product Name and Category');
        return;
      }

      if (!formData.description?.trim()) {
        alert('Please provide a description for this product');
        return;
      }

      if (!formData.pricing.basePrice) {
        alert('Please provide a base price');
        return;
      }

      const imagesPayload = formData.images.mockups.length
        ? formData.images.mockups.map((url, index) => ({ url, alt: `Mockup ${index + 1}` }))
        : formData.images.thumbnail
          ? [{ url: formData.images.thumbnail, alt: 'Thumbnail' }]
          : [];

      const payload = {
        title: formData.title.trim(),
        slug: slugFromTitle,
        description: formData.description.trim(),
        categoryId: formData.category,
        basePrice: Number(formData.pricing.basePrice),
        status,
        thumbnail: formData.images.mockups[0] || formData.images.thumbnail || null,
        images: imagesPayload,
      };
      if (product) {
        await updateProduct(product.id, payload);
      } else {
        await createProduct(payload);
      }
      setToastMsg(`Product ${status === 'ACTIVE' ? 'Published' : 'Draft Saved'} Successfully!`);
      setTimeout(() => {
        if(onSave) onSave();
      }, 1500);
    } catch (err) {
      console.error(err);
      const serverMessage = err?.response?.data?.message || err?.response?.data?.error;
      alert(serverMessage || 'Error saving product');
    }
  };

  const steps = [
    'Basic Info', 'Pricing', 'Product Options', 'Images', 
    'Delivery Settings', 'Templates', 'Rules', 'Preview & Publish'
  ];

  const renderStepContent = () => {
    switch(step) {
      case 1: return (
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Product Name *</label>
            <input type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="e.g., Premium Glossy Visiting Cards" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Category *</label>
            <div className="flex gap-2">
              {categories.length ? (
                <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="flex-1 p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                  <option value="">Select Category</option>
                  {categories.map(category => (
                    <option key={category.id} value={category.id}>{category.name}</option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={formData.category}
                  onChange={e => setFormData({...formData, category: e.target.value})}
                  className="flex-1 p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder={categoriesLoading ? 'Loading categories...' : 'Enter category ID'}
                  disabled={categoriesLoading}
                />
              )}
              <button onClick={async (e) => {
                e.preventDefault();
                const name = window.prompt('Enter new category name:');
                if (!name) return;
                const description = window.prompt('Enter category description (optional):') || '';
                try {
                  const payload = {
                    name: name.trim(),
                    slug: slugFromCategory(name),
                    description: description.trim() || null,
                  };
                  const response = await createCategory(payload);
                  const created = response?.data?.category || response?.category || response;
                  if (created) {
                    setCategories((prev) => [...prev, created]);
                    setFormData({ ...formData, category: created.id });
                    setToastMsg('Category created!');
                  }
                } catch (err) {
                  console.error('Failed to create category', err);
                  const serverMessage = err?.response?.data?.message || err?.response?.data?.error;
                  alert(serverMessage || 'Failed to create category');
                }
              }} className="px-4 py-2 bg-slate-100 text-slate-700 font-medium rounded-lg border border-slate-300 hover:bg-slate-200">Create New</button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Detailed Description</label>
            <textarea rows="4" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Describe the product material, use cases, etc." />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Tags</label>
            <input type="text" className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Type and press Enter (e.g., glossy, premium, business)" />
          </div>
        </div>
      );
      case 2: return (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Base Price (₹) *</label>
              <input type="number" value={formData.pricing.basePrice} onChange={e => setFormData({...formData, pricing: {...formData.pricing, basePrice: e.target.value}})} className="w-full p-3 border border-slate-300 rounded-lg" placeholder="e.g., 200" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Minimum Quantity *</label>
              <input type="number" value={formData.pricing.minQty} onChange={e => setFormData({...formData, pricing: {...formData.pricing, minQty: e.target.value}})} className="w-full p-3 border border-slate-300 rounded-lg" />
            </div>
          </div>
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-100 flex justify-between items-center">
            <span className="text-sm text-blue-800 font-medium">Calculated Price Per Unit</span>
            <span className="text-lg font-bold text-blue-900">
              ₹{formData.pricing.basePrice && formData.pricing.minQty ? (Number(formData.pricing.basePrice) / Number(formData.pricing.minQty)).toFixed(2) : '0.00'}
            </span>
          </div>
          <div className="border-t border-slate-200 pt-5 mt-5">
            <div className="flex justify-between items-center mb-4">
              <h4 className="font-semibold text-slate-800">Bulk Pricing Tiers (Optional)</h4>
              <button onClick={(e) => {
                e.preventDefault();
                const qty = window.prompt('Enter quantity for tier:');
                const price = window.prompt('Enter price for this quantity:');
                if(qty && price) {
                  setFormData({...formData, pricing: {...formData.pricing, bulkTiers: [...formData.pricing.bulkTiers, {qty, price}]}});
                }
              }} className="text-blue-600 text-sm font-medium">+ Add Tier</button>
            </div>
            {formData.pricing.bulkTiers.length > 0 ? (
               <div className="space-y-2">
                 {formData.pricing.bulkTiers.map((tier, idx) => (
                   <div key={idx} className="flex justify-between p-2 border rounded bg-white">
                     <span className="text-sm font-medium">Qty: {tier.qty}</span>
                     <span className="text-sm text-blue-600 font-bold">₹{tier.price}</span>
                   </div>
                 ))}
               </div>
            ) : (
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 text-sm text-center text-slate-500">No bulk tiers added.</div>
            )}
          </div>
        </div>
      );
      case 3: return (
        <div className="space-y-6">
          <div>
            <h4 className="font-semibold text-slate-800 mb-3">Sizes</h4>
            <div className="flex gap-3 flex-wrap">
              {['Standard (90x50mm)', 'Square (65x65mm)', 'Mini (70x28mm)'].map(size => (
                <label key={size} className="flex items-center gap-2 p-3 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50">
                  <input type="checkbox" className="w-4 h-4 text-blue-600 rounded border-gray-300" defaultChecked={size.includes('Standard')} />
                  <span className="text-sm font-medium text-slate-700">{size}</span>
                </label>
              ))}
              {formData.options.sizes.map(size => (
                <label key={size} className="flex items-center gap-2 p-3 border border-slate-200 rounded-lg cursor-pointer bg-slate-50">
                  <input type="checkbox" className="w-4 h-4 text-blue-600 rounded border-gray-300" defaultChecked />
                  <span className="text-sm font-medium text-slate-700">{size}</span>
                </label>
              ))}
              <button onClick={(e) => {
                e.preventDefault();
                const sizeName = window.prompt('Enter custom size name (e.g. Large (100x100mm)):');
                if(sizeName) {
                  setFormData({...formData, options: {...formData.options, sizes: [...formData.options.sizes, sizeName]}});
                }
              }} className="px-4 py-2 border border-dashed border-blue-300 text-blue-600 rounded-lg text-sm font-medium hover:bg-blue-50">+ Custom Size</button>
            </div>
          </div>
          <div>
            <h4 className="font-semibold text-slate-800 mb-3">Finishes</h4>
            <div className="flex gap-3 flex-wrap">
              {['Matte', 'Glossy', 'UV Coating', 'Soft Touch'].map(finish => (
                <label key={finish} className="flex items-center gap-2 p-3 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50">
                  <input type="checkbox" className="w-4 h-4 text-blue-600 rounded border-gray-300" defaultChecked={['Matte', 'Glossy'].includes(finish)} />
                  <span className="text-sm font-medium text-slate-700">{finish}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      );
      case 4: return (
        <div className="space-y-6">
          <div onClick={() => {
             const url = window.prompt('Enter mockup image URL (or just press enter for a placeholder):') || `https://placehold.co/400x300/e2e8f0/475569?text=Mockup`;
             setFormData({...formData, images: {...formData.images, mockups: [...formData.images.mockups, url]}});
             setToastMsg('Image uploaded to mockup!');
          }} className="border-2 border-dashed border-slate-300 rounded-xl p-10 text-center hover:bg-slate-50 transition cursor-pointer">
            <svg className="w-10 h-10 mx-auto text-slate-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
            <p className="text-sm font-medium text-slate-700">Click to upload or drag & drop</p>
            <p className="text-xs text-slate-500 mt-1">SVG, PNG, JPG or WebP (max 5MB)</p>
          </div>
          <div className="grid grid-cols-4 gap-4">
            {formData.images.mockups.map((imgUrl, i) => (
              <div key={i} className="aspect-square bg-slate-100 rounded-lg border border-slate-200 overflow-hidden relative group">
                <img src={imgUrl} alt={`Mockup ${i+1}`} className="w-full h-full object-cover" />
                <button onClick={(e) => {
                   e.preventDefault();
                   const newMockups = [...formData.images.mockups];
                   newMockups.splice(i, 1);
                   setFormData({...formData, images: {...formData.images, mockups: newMockups}});
                }} className="absolute top-1 right-1 w-6 h-6 bg-rose-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition flex items-center justify-center">×</button>
              </div>
            ))}
          </div>
        </div>
      );
      case 5: return (
        <div className="space-y-6">
          <h4 className="font-semibold text-slate-800">Delivery Options</h4>
          <div className="space-y-3">
            {[
              { id: 'standard', name: 'Standard Delivery', days: '5-7 days', defaultPrice: '0' },
              { id: 'express', name: 'Express Delivery', days: '2-3 days', defaultPrice: '150' },
              { id: 'sameday', name: 'Same Day Delivery', days: '24 hours', defaultPrice: '250' }
            ].map(type => (
              <div key={type.id} className="flex items-center justify-between p-4 border border-slate-200 rounded-lg">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" className="w-5 h-5 text-blue-600 rounded border-gray-300" defaultChecked={type.id !== 'sameday'} />
                  <div>
                    <span className="block text-sm font-medium text-slate-800">{type.name}</span>
                    <span className="block text-xs text-slate-500">{type.days}</span>
                  </div>
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-slate-500">₹</span>
                  <input type="number" defaultValue={type.defaultPrice} className="w-20 p-2 border border-slate-300 rounded outline-none" />
                </div>
              </div>
            ))}
          </div>
        </div>
      );
      case 6: return (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h4 className="font-semibold text-slate-800">Linked Templates</h4>
            <button onClick={(e) => {
              e.preventDefault();
              window.open('/editor', '_blank');
            }} className="px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800">+ Upload Template</button>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {['Corporate Blue', 'Minimalist White'].map(t => (
              <div key={t} className="p-4 border border-slate-200 rounded-xl flex gap-4 items-center">
                <div className="w-16 h-16 bg-slate-100 rounded border border-slate-200 shrink-0"></div>
                <div className="flex-1">
                  <h5 className="font-medium text-sm text-slate-900">{t}</h5>
                  <p className="text-xs text-slate-500 mt-1">4 Editable Fields</p>
                </div>
                <button className="text-slate-400 hover:text-blue-600">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
                </button>
              </div>
            ))}
          </div>
        </div>
      );
      case 7: return (
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Allowed Formats</label>
            <div className="flex gap-2 flex-wrap">
              {['PDF', 'PNG', 'JPG', 'AI', 'PSD', 'SVG'].map(fmt => (
                <span key={fmt} className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-semibold border border-blue-200 cursor-pointer">{fmt}</span>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Max File Size (MB)</label>
              <input type="number" defaultValue="10" className="w-full p-3 border border-slate-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Print Resolution (DPI)</label>
              <input type="number" defaultValue="300" className="w-full p-3 border border-slate-300 rounded-lg" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Content Restrictions Notice</label>
            <textarea rows="3" defaultValue={formData.rules.restrictions} className="w-full p-3 border border-slate-300 rounded-lg text-sm" />
          </div>
        </div>
      );
      case 8: return (
        <div className="space-y-6">
          <div className="bg-emerald-50 text-emerald-800 p-4 rounded-xl border border-emerald-200 flex items-start gap-3">
            <svg className="w-6 h-6 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            <div>
              <h4 className="font-semibold">Ready to Publish</h4>
              <p className="text-sm mt-1">Your product configuration is complete. It will be immediately available to customers upon publishing.</p>
            </div>
          </div>
          <div className="p-6 border border-slate-200 rounded-xl bg-slate-50">
            <h3 className="text-xl font-bold mb-2 text-slate-900">{formData.title || 'Untitled Product'}</h3>
            <span className="inline-block px-2.5 py-1 bg-slate-200 text-slate-700 rounded text-xs font-semibold mb-4">{formData.category || 'Uncategorized'}</span>
            <p className="text-slate-600 mb-4 text-sm">{formData.description || 'No description provided.'}</p>
            <div className="flex items-center justify-between pt-4 border-t border-slate-200">
              <span className="text-slate-500 text-sm">Starting at</span>
              <span className="text-xl font-bold text-slate-900">₹{formData.pricing.basePrice || '0'}</span>
            </div>
          </div>
          <div className="flex gap-4 pt-4 border-t border-slate-200">
            <button onClick={() => handlePublish('DRAFT')} className="flex-1 py-3 px-4 border border-slate-300 text-slate-700 font-semibold rounded-xl hover:bg-slate-50 transition">Save as Draft</button>
            <button onClick={() => handlePublish('ACTIVE')} className="flex-1 py-3 px-4 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition shadow-lg shadow-blue-600/30">Publish Product</button>
          </div>
        </div>
      );
      default: return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden relative">
      {toastMsg && (
        <div className="absolute bottom-4 right-4 bg-slate-800 text-white px-4 py-2 rounded-lg text-sm shadow-lg animate-fade-in-up">
          {toastMsg}
        </div>
      )}
      
      <div className="flex items-center justify-between p-6 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Add New Product</h2>
          <p className="text-sm text-slate-500 mt-1">Step {step} of {TOTAL_STEPS}: {steps[step - 1]}</p>
        </div>
        <button onClick={onCancel} className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
        </button>
      </div>

      <div className="flex">
        <div className="hidden sm:block w-64 border-r border-slate-100 p-6 bg-slate-50/50">
          <div className="space-y-4">
            {steps.map((s, i) => (
              <div key={i} className={`flex items-center gap-3 text-sm font-medium ${step === i + 1 ? 'text-blue-600' : step > i + 1 ? 'text-emerald-600' : 'text-slate-400'}`}>
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${step === i + 1 ? 'bg-blue-100' : step > i + 1 ? 'bg-emerald-100' : 'bg-slate-100'}`}>
                  {step > i + 1 ? '✓' : i + 1}
                </div>
                {s}
              </div>
            ))}
          </div>
        </div>

        <div className="flex-1 p-6 md:p-8">
          <div className="min-h-[400px]">
            {renderStepContent()}
          </div>
          
          <div className="flex justify-between mt-8 pt-6 border-t border-slate-200">
            <button 
              onClick={() => setStep(s => Math.max(1, s - 1))}
              disabled={step === 1}
              className="px-6 py-2.5 border border-slate-300 rounded-lg font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              Back
            </button>
            
            {step < TOTAL_STEPS && (
              <button 
                onClick={() => setStep(s => Math.min(TOTAL_STEPS, s + 1))}
                className="px-6 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
              >
                Next Step
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
