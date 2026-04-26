import { useEffect, useState } from 'react';
import Button from '../components/Button';
import LoadingScreen from '../common/LoadingScreen';
import SectionHeading from '../common/SectionHeading';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { getCategories, createCategory, updateCategory, deleteCategory } from '../services/categoryService';

export default function AdminCategories() {
  useDocumentTitle('Category Management');
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  
  const [editingId, setEditingId] = useState('');
  const [form, setForm] = useState({ name: '', slug: '', description: '' });

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await getCategories();
        if (active) setCategories(data.categories || []);
      } catch (err) {
        if (active) setError('Failed to load categories.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, []);

  function handleEdit(category) {
    setEditingId(category.id);
    setForm({ name: category.name, slug: category.slug, description: category.description || '' });
  }

  function resetForm() {
    setEditingId('');
    setForm({ name: '', slug: '', description: '' });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      if (editingId) {
        await updateCategory(editingId, form);
        setMessage('Category updated.');
      } else {
        await createCategory(form);
        setMessage('Category created.');
      }
      const data = await getCategories();
      setCategories(data.categories || []);
      resetForm();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save category.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Are you sure? All products in this category will become uncategorized.')) return;
    try {
      await deleteCategory(id);
      setCategories(categories.filter(c => c.id !== id));
      setMessage('Category deleted.');
    } catch (err) {
      setError('Failed to delete category.');
    }
  }

  if (loading) return <LoadingScreen label="Loading categories" />;

  return (
    <div className="space-y-10">
      <SectionHeading 
        eyebrow="Taxonomy"
        title="Category Manager."
        description="Organize your store by creating and managing product categories."
      />

      {error && <div className="rounded-[28px] border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">{error}</div>}
      {message && <div className="rounded-[28px] border border-emerald-200 bg-emerald-50 p-6 text-sm text-emerald-800">{message}</div>}

      <div className="grid gap-8 lg:grid-cols-[1fr_0.7fr]">
        <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-400">Name</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-400">Slug</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-400">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {categories.map(category => (
                <tr key={category.id} className="hover:bg-slate-50/50 transition">
                  <td className="px-6 py-4 font-bold text-slate-950">{category.name}</td>
                  <td className="px-6 py-4 text-sm text-slate-500">{category.slug}</td>
                  <td className="px-6 py-4 space-x-3">
                    <button onClick={() => handleEdit(category)} className="text-[#006AFF] text-sm font-bold hover:underline">Edit</button>
                    <button onClick={() => handleDelete(category.id)} className="text-rose-600 text-sm font-bold hover:underline">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <form onSubmit={handleSubmit} className="rounded-[34px] bg-slate-950 p-8 text-white shadow-2xl h-fit">
          <h3 className="text-2xl font-bold">{editingId ? 'Update' : 'Create'} Category</h3>
          <div className="mt-6 space-y-4">
            <label className="block">
              <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Name</span>
              <input 
                value={form.name} 
                onChange={e => setForm({...form, name: e.target.value})}
                className="mt-2 w-full rounded-2xl bg-white/10 border border-white/15 px-4 py-3 outline-none focus:bg-white/20 transition"
                placeholder="e.g. Visiting Cards"
                required
              />
            </label>
            <label className="block">
              <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Slug</span>
              <input 
                value={form.slug} 
                onChange={e => setForm({...form, slug: e.target.value})}
                className="mt-2 w-full rounded-2xl bg-white/10 border border-white/15 px-4 py-3 outline-none focus:bg-white/20 transition"
                placeholder="e.g. visiting-cards"
                required
              />
            </label>
            <label className="block">
              <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Description</span>
              <textarea 
                value={form.description} 
                onChange={e => setForm({...form, description: e.target.value})}
                className="mt-2 w-full rounded-2xl bg-white/10 border border-white/15 px-4 py-3 outline-none focus:bg-white/20 transition"
                placeholder="Category details..."
                rows={3}
              />
            </label>
            <div className="pt-4 space-y-3">
              <Button type="submit" className="w-full" disabled={saving}>
                {saving ? 'Saving...' : editingId ? 'Update Category' : 'Create Category'}
              </Button>
              {editingId && <Button type="button" variant="ghost" onClick={resetForm} className="w-full text-white hover:bg-white/10">Cancel</Button>}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
