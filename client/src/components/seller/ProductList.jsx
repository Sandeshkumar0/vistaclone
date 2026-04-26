import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getProducts, deleteProduct, createProduct } from '../../services/productService';

export default function ProductList({ onAdd, onEdit }) {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProducts();
  }, [user]);

  const loadProducts = async () => {
    if (!user) return;
    try {
      setLoading(true);
      const data = await getProducts({ sellerId: user.id });
      setProducts(data.products || []);
    } catch (err) {
      console.error('Failed to load products', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await deleteProduct(id);
        loadProducts();
      } catch (err) {
        console.error('Failed to delete product', err);
        alert('Failed to delete product.');
      }
    }
  };

  const handleDuplicate = async (product) => {
    try {
      const { id, slug, createdAt, updatedAt, ...cloneData } = product;
      cloneData.name = cloneData.name + ' (Copy)';
      // Backend expects slightly different shape maybe? 
      // The API creates product from payload.
      await createProduct(cloneData);
      loadProducts();
    } catch (err) {
      console.error('Failed to duplicate product', err);
      alert('Failed to duplicate product.');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <svg className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
            <input type="text" placeholder="Search products..." className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <select className="border border-slate-300 rounded-lg px-4 py-2 bg-white text-slate-700 outline-none focus:ring-2 focus:ring-blue-500">
            <option>All Categories</option>
            <option>Visiting Cards</option>
            <option>Posters</option>
          </select>
        </div>
        <button onClick={onAdd} className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-medium flex items-center gap-2 transition w-full sm:w-auto justify-center">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
          Add Product
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full py-10 text-center text-slate-500">Loading products...</div>
        ) : products.length === 0 ? (
          <div className="col-span-full py-10 text-center text-slate-500">No products found. Click "Add Product" to create one.</div>
        ) : (
          products.map(product => (
            <div key={product.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-lg transition">
              <div className="aspect-[4/3] bg-slate-50 border-b border-slate-100 p-4 flex items-center justify-center">
                <img src={product.thumbnail || product.imageUrl || `https://api.dicebear.com/7.x/shapes/svg?seed=${product.name}`} alt={product.name} className="max-h-full rounded-xl shadow-sm" />
              </div>
              <div className="p-5">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-slate-900 text-lg line-clamp-1">{product.name}</h3>
                  <span className={`px-2 py-0.5 rounded text-xs font-semibold ${product.status === 'ACTIVE' || product.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                    {product.status || 'Draft'}
                  </span>
                </div>
                <p className="text-sm text-slate-500 mb-4">{product.category?.name || 'Category'}</p>
                <p className="font-bold text-slate-900 mb-6">₹{product.basePrice || product.price || 0} <span className="text-xs font-normal text-slate-500">/ base</span></p>
                <div className="flex gap-2">
                  <button onClick={() => onEdit(product)} className="flex-1 px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition">Edit</button>
                  <button onClick={() => handleDuplicate(product)} className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition">Duplicate</button>
                  <button onClick={() => handleDelete(product.id)} className="p-2 border border-rose-200 text-rose-600 rounded-lg hover:bg-rose-50 transition">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
