import Button from '../components/Button';

export default function EditorChoiceModal({
  open,
  onClose,
  onSelect,
  productTitle,
  canvaEnabled,
  canvaLoading,
  roleLabel,
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-900/50 p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="w-full max-w-lg rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_24px_60px_rgba(15,23,42,0.24)]"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
              Choose editor
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">
              {productTitle || 'Customize your design'}
            </h2>
            {roleLabel ? (
              <p className="mt-1 text-sm text-slate-500">Editing as {roleLabel}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-3 py-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => onSelect('canva')}
            disabled={canvaLoading || !canvaEnabled}
            className={`flex flex-col items-start gap-2 rounded-2xl border px-4 py-4 text-left transition ${
              canvaLoading || canvaEnabled
                ? 'border-[#60c1f8] bg-[#e9f7ff] text-slate-900 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(56,189,248,0.25)]'
                : 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
            }`}
          >
            <span className="text-lg font-semibold">Canva editor</span>
            <span className="text-sm text-slate-600">
              Use Canva templates and publish a ready-made design.
            </span>
            {canvaLoading ? (
              <span className="text-xs font-semibold text-slate-500">
                Checking Canva settings...
              </span>
            ) : !canvaEnabled ? (
              <span className="text-xs font-semibold text-rose-500">
                Canva key not configured on the server.
              </span>
            ) : null}
          </button>

          <button
            type="button"
            onClick={() => onSelect('fabric')}
            className="flex flex-col items-start gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-4 text-left text-slate-900 transition hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(15,23,42,0.1)]"
          >
            <span className="text-lg font-semibold">Fabric.js editor</span>
            <span className="text-sm text-slate-600">
              Full control with the built-in canvas editor.
            </span>
          </button>
        </div>

        <div className="mt-6 flex items-center justify-end">
          <Button variant="secondary" onClick={onClose} className="px-6">
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
}
