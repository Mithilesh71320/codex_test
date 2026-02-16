"use client";

import { createContext, useCallback, useMemo, useState } from "react";

export const ToastContext = createContext(null);

function ToastItem({ toast, onRemove }) {
  const typeStyles =
    toast.type === "error"
      ? "border-red-200 bg-red-50 text-red-900"
      : "border-emerald-200 bg-emerald-50 text-emerald-900";

  return (
    <div
      className={`w-full rounded-xl border px-4 py-3 shadow-sm ${typeStyles}`}
      role="status"
      aria-live="polite"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold">{toast.title}</p>
          {toast.message ? <p className="mt-1 text-sm">{toast.message}</p> : null}
        </div>
        <button
          type="button"
          onClick={() => onRemove(toast.id)}
          className="text-xs font-medium opacity-70 transition hover:opacity-100"
        >
          Close
        </button>
      </div>
    </div>
  );
}

export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((toastId) => {
    setToasts((current) => current.filter((item) => item.id !== toastId));
  }, []);

  const pushToast = useCallback(
    ({ title, message = "", type = "success", duration = 3500 }) => {
      const id = crypto.randomUUID();
      const toast = { id, title, message, type };

      setToasts((current) => [...current, toast]);

      window.setTimeout(() => {
        removeToast(id);
      }, duration);
    },
    [removeToast]
  );

  const contextValue = useMemo(
    () => ({
      pushToast,
      removeToast,
    }),
    [pushToast, removeToast]
  );

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 top-4 z-50 mx-auto w-full max-w-md px-4">
        <div className="pointer-events-auto space-y-2">
          {toasts.map((toast) => (
            <ToastItem key={toast.id} toast={toast} onRemove={removeToast} />
          ))}
        </div>
      </div>
    </ToastContext.Provider>
  );
}
