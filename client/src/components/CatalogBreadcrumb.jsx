import { Link } from 'react-router-dom';

export default function CatalogBreadcrumb({ items = [] }) {
  if (!items.length) {
    return null;
  }

  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
      {items.map((item, index) => {
        const last = index === items.length - 1;

        return (
          <div key={`${item.label}-${index}`} className="flex items-center gap-2">
            {item.to && !last ? (
              <Link to={item.to} className="transition hover:text-slate-950">
                {item.label}
              </Link>
            ) : (
              <span className={last ? 'font-medium text-slate-950' : ''}>{item.label}</span>
            )}
            {!last ? <span className="text-slate-300">/</span> : null}
          </div>
        );
      })}
    </nav>
  );
}

