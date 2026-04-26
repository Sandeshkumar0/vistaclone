import { Link } from 'react-router-dom';
import Button from '../components/Button';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl rounded-[30px] border border-line bg-white/85 p-8 text-center shadow-soft">
      <p className="text-xs font-semibold uppercase tracking-[0.28em] text-teal-700">404</p>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-900">Page not found</h1>
      <p className="mt-3 text-sm leading-6 text-slate-600">
        The route you opened does not exist yet. Let&apos;s bring you back to the home page.
      </p>
      <Button as={Link} to="/" className="mt-6">
        Go home
      </Button>
    </div>
  );
}
