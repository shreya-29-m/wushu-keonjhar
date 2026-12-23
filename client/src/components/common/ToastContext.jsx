import { useCallback, useMemo, useState } from 'react';
import { ToastContext } from '../../hooks/useToast';

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    ({ type = 'info', message = '', durationMs = 4500 } = {}) => {
      const text = String(message || '').trim();
      if (!text) return '';
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => {
        if (prev.some((t) => t.type === type && t.message === text)) {
          return prev;
        }
        return [...prev.slice(-3), { id, type, message: text }];
      });
      if (typeof window !== 'undefined' && durationMs > 0) {
        window.setTimeout(() => dismissToast(id), durationMs);
      }
      return id;
    },
    [dismissToast],
  );

  const value = useMemo(
    () => ({
      toasts,
      showToast,
      dismissToast,
      success: (message) => showToast({ type: 'success', message }),
      error: (message) => showToast({ type: 'error', message }),
      info: (message) => showToast({ type: 'info', message }),
    }),
    [toasts, showToast, dismissToast],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 max-w-sm w-[calc(100%-2rem)]"
        >
          {toasts.map((t) => (
            <div
              key={t.id}
              role={t.type === 'error' ? 'alert' : 'status'}
              className={`flex items-start justify-between gap-2 px-3.5 py-2.5 rounded border shadow-lg text-xs font-body ${
                t.type === 'error'
                  ? 'bg-red-950/95 border-red-500/70 text-red-100'
                  : t.type === 'success'
                    ? 'bg-emerald-950/95 border-light-primary dark:border-dark-primary text-emerald-100'
                    : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface'
              }`}
            >
              <span>{t.message}</span>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => dismissToast(t.id)}
                className="opacity-75 hover:opacity-100 font-bold px-1"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </ToastContext.Provider>
  );
}
