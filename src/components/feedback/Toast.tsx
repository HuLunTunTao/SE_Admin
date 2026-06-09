import { useState, useCallback, useMemo, type ReactNode } from 'react';
import { ToastContext } from './useToast';

interface ToastItem {
  id: number;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
}

let nextId = 0;

const typeStyles: Record<ToastItem['type'], string> = {
  info: 'border-l-info bg-info-wash',
  warning: 'border-l-cau-gold bg-cau-gold-wash',
  error: 'border-l-danger bg-danger-wash',
  success: 'border-l-cau-green bg-cau-green-wash',
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = useCallback((message: string, type: ToastItem['type'] = 'info') => {
    const id = nextId++;
    setToasts((prev) => [...prev.slice(-4), { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
  }, []);

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 max-w-sm" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`px-5 py-3 rounded text-sm leading-relaxed shadow border-l-3 ${typeStyles[t.type]}`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
