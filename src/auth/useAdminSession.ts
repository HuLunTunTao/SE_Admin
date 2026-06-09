import { createContext, useContext } from 'react';
import type { AdminProfile } from '@/api/types';

export interface AdminSessionContextValue {
  token: string | null;
  profile: AdminProfile | null;
  bootstrapMode: boolean;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (token: string, expiresIn?: number) => Promise<void>;
  logout: () => Promise<void>;
  setBootstrapMode: (v: boolean) => void;
  updateProfile: (p: AdminProfile) => void;
}

export const AdminSessionContext = createContext<AdminSessionContextValue | null>(null);

export function useAdminSession(): AdminSessionContextValue {
  const ctx = useContext(AdminSessionContext);
  if (!ctx) throw new Error('useAdminSession must be used within AdminSessionProvider');
  return ctx;
}
