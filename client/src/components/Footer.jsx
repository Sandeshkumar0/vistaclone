export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white/80">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_12px_30px_rgba(15,23,42,0.05)] md:grid-cols-[1.2fr_0.8fr_0.8fr]">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/smartprint-logo.png"
                alt="SmartPrint"
                className="h-12 w-12 rounded-2xl object-contain bg-white shadow-[0_10px_24px_rgba(15,23,42,0.08)]"
              />
              <div>
                <p className="text-base font-semibold tracking-tight text-slate-950">SmartPrint</p>
                <p className="text-sm text-slate-500">Modern custom printing workspace</p>
              </div>
            </div>
            <p className="max-w-md text-sm leading-6 text-slate-600">
              SmartPrint helps teams create custom print products through a clean discovery flow,
              product browsing, and editor-ready personalization.
            </p>
          </div>

          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.26em] text-slate-500">Built for</p>
            <ul className="mt-4 space-y-2 text-sm text-slate-600">
              <li>Authentication and accounts</li>
              <li>Product listing and details</li>
              <li>Future editor-ready architecture</li>
            </ul>
          </div>

          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.26em] text-slate-500">Coming next</p>
            <ul className="mt-4 space-y-2 text-sm text-slate-600">
              <li>Design editor</li>
              <li>Seller workflows</li>
              <li>Inventory and automation</li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
