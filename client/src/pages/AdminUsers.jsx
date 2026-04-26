import { useEffect, useState } from 'react';
import LoadingScreen from '../common/LoadingScreen';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { getAdminUsers } from '../services/adminService';

export default function AdminUsers() {
  useDocumentTitle('User Directory');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadUsers() {
      try {
        const data = await getAdminUsers();
        if (active) {
          setUsers(data.users || []);
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || 'Failed to load user directory.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadUsers();
    return () => { active = false; };
  }, []);

  if (loading) {
    return <LoadingScreen label="Loading user directory" />;
  }

  return (
    <div className="space-y-10">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-slate-400">User Directory</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-950">Platform Users.</h1>
        <p className="mt-3 text-base text-slate-600">Overview of all registered customers, sellers, and administrators.</p>
      </div>

      {error ? (
        <div className="rounded-[28px] border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">{error}</div>
      ) : null}

      <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left">
          <thead className="border-b border-slate-100 bg-slate-50">
            <tr>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-400">User</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-400">Role</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-400">Joined</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-400">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-slate-50/50 transition">
                <td className="px-6 py-5">
                  <p className="text-sm font-bold text-slate-950">{user.name || 'No Name'}</p>
                  <p className="text-xs text-slate-500">{user.email}</p>
                </td>
                <td className="px-6 py-5 text-sm font-bold text-slate-950">
                  <span className={`rounded-full px-2 py-0.5 text-[10px] uppercase ${
                    user.role === 'ADMIN' ? 'bg-slate-950 text-white' : 
                    user.role === 'SELLER' ? 'bg-sky-100 text-sky-700' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {user.role}
                  </span>
                </td>
                <td className="px-6 py-5 text-sm text-slate-500">{new Date(user.createdAt).toLocaleDateString()}</td>
                <td className="px-6 py-5">
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-[10px] font-bold uppercase text-emerald-700">Active</span>
                </td>
              </tr>
            ))}
            {!users.length && (
              <tr>
                <td colSpan="4" className="px-6 py-12 text-center text-sm text-slate-500">No users found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
