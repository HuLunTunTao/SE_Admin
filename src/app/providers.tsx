import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { AdminSessionProvider } from '@/auth/AdminSessionProvider';
import type { ReactNode } from 'react';
import { ToastProvider } from '@/components/feedback/Toast';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AdminSessionProvider>
          <ToastProvider>
            {children}
          </ToastProvider>
        </AdminSessionProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
