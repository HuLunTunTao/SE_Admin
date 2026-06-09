import { createContext, useContext } from 'react';

interface ToastItem {
  id: number;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastItem['type']) => void;
}

export const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
