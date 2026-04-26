import { createContext, useContext, useMemo, useRef, useState } from 'react';

const ToastContext = createContext(null);

function normalizeToast(input) {
  if (typeof input === 'string') {
    return {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      title: input,
      description: '',
      tone: 'default',
    };
  }

  return {
    id: input?.id || `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    title: input?.title || 'Notice',
    description: input?.description || '',
    tone: input?.tone || 'default',
  };
}

export function ToastProvider({ children }) {
  const timersRef = useRef(new Map());
  const [toasts, setToasts] = useState([]);

  function removeToast(id) {
    setToasts((current) => current.filter((toast) => toast.id !== id));

    const timer = timersRef.current.get(id);
    if (timer) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
  }

  function pushToast(input) {
    const toast = normalizeToast(input);

    setToasts((current) => [toast, ...current].slice(0, 4));

    const timer = window.setTimeout(() => removeToast(toast.id), 2800);
    timersRef.current.set(toast.id, timer);

    return toast.id;
  }

  const value = useMemo(
    () => ({
      pushToast,
      removeToast,
    }),
    [],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[70] flex w-[min(92vw,360px)] flex-col gap-3">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto rounded-[22px] border bg-white p-4 shadow-[0_18px_40px_rgba(15,23,42,0.18)] ${
              toast.tone === 'success'
                ? 'border-emerald-200'
                : toast.tone === 'error'
                  ? 'border-rose-200'
                  : 'border-slate-200'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-slate-950">{toast.title}</p>
                {toast.description ? <p className="mt-1 text-sm leading-6 text-slate-600">{toast.description}</p> : null}
              </div>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className="rounded-full px-2 py-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                aria-label="Dismiss toast"
              >
                ×
              </button>
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error('useToast must be used inside ToastProvider');
  }

  return context;
}
