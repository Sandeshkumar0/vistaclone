import { Outlet, Link } from 'react-router-dom';

export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-paper">
      <div className="mx-auto grid min-h-screen max-w-7xl lg:grid-cols-[1.05fr_0.95fr]">
        <section className="flex items-center px-4 py-10 sm:px-6 lg:px-10">
          <div className="max-w-xl">
            <Link to="/" className="inline-flex items-center gap-3">
              <img
                src="/smartprint-logo.png"
                alt="SmartPrint"
                className="h-12 w-12 rounded-2xl object-contain bg-white shadow-soft"
              />
              <div>
                <p className="text-sm font-semibold text-slate-900">SmartPrint</p>
                <p className="text-xs text-slate-500">Modern custom print studio</p>
              </div>
            </Link>

            <h1 className="mt-8 text-4xl font-semibold tracking-tight text-slate-900 md:text-5xl">
              A cleaner start for custom printing.
            </h1>
            <p className="mt-4 max-w-lg text-base leading-7 text-slate-600">
              Sign in or create an account to explore products, open the customize placeholder, and
              move into your dashboard. The editor, cart, and saved designs are ready in the app flow.
            </p>
          </div>
        </section>

        <section className="flex items-center justify-center px-4 py-10 sm:px-6 lg:px-10">
          <div className="w-full max-w-md">
            <Outlet />
          </div>
        </section>
      </div>
    </div>
  );
}
