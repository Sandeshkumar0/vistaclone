import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const linkClassName = ({ isActive }) =>
  `block rounded-2xl px-4 py-3 text-sm transition ${
    isActive ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
  }`;

export default function AdminSidebar() {
  const { user } = useAuth();

  return (
    <aside className="flex h-full flex-col rounded-[28px] border border-line bg-white/85 p-5 shadow-soft">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-teal-700">Admin</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">SmartPrint</h2>
        <p className="mt-1 text-sm text-slate-500">Product and platform control panel</p>
      </div>

      <nav className="mt-8 space-y-2">
        <NavLink to="/admin" end className={linkClassName}>
          Dashboard
        </NavLink>
        <NavLink to="/admin/products" className={linkClassName}>
          Products
        </NavLink>
        <NavLink to="/admin/categories" className={linkClassName}>
          Categories
        </NavLink>
        <NavLink to="/admin/orders" className={linkClassName}>
          Orders
        </NavLink>
        <NavLink to="/admin/users" className={linkClassName}>
          Users
        </NavLink>
      </nav>

      <div className="mt-auto rounded-3xl bg-paper p-4">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Signed in as</p>
        <p className="mt-2 text-sm font-medium text-slate-900">{user?.name}</p>
        <p className="text-xs text-slate-500">{user?.role}</p>
      </div>
    </aside>
  );
}
