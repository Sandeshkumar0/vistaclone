import { Link } from 'react-router-dom';

export default function Breadcrumbs({ items = [] }) {
  if (!items.length) return null;

  return (
    <nav className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        const content = item.to ? (
          <Link to={item.to} className="hover:text-slate-900">
            {item.label}
          </Link>
        ) : (
          <span className="text-slate-950">{item.label}</span>
        );

        return (
          <div key={`${item.label}-${index}`} className="flex items-center gap-2">
            {content}
            {!isLast ? <span className="text-slate-300">›</span> : null}
          </div>
        );
      })}
    </nav>
  );
}
