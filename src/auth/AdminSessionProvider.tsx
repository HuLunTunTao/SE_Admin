import { useState, useCallback, useMemo, useEffect, useRef, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { getStoredToken, storeToken, clearSession } from './admin-session';
import { setTokenAccessor, setOnUnauthorized } from '@/api/client';
import { getAdminProfile, logoutAdmin } from '@/api/admin-api';
import { AdminSessionContext } from './useAdminSession';
import type { AdminSessionContextValue } from './useAdminSession';

export function AdminSessionProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [token, setTokenState] = useState<string | null>(null);
  const [profile, setProfile] = useState<AdminSessionContextValue['profile']>(null);
  const [bootstrapMode, setBootstrapMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const tokenRef = useRef<string | null>(null);
  const initialised = useRef(false);
  const loginInProgress = useRef(false);

  const setToken = useCallback((t: string | null) => {
    tokenRef.current = t;
    setTokenState(t);
  }, []);

  // Sync token accessor and unauthorised handler
  useEffect(() => {
    setTokenAccessor(() => tokenRef.current);
    setOnUnauthorized(() => {
      // Don't clear token during login flow
      if (loginInProgress.current) return;
      clearSession();
      setToken(null);
      setProfile(null);
      setBootstrapMode(false);
      queryClient.clear();
    });
  }, [queryClient, setToken]);

  // Restore session once on mount
  useEffect(() => {
    if (initialised.current) return;
    initialised.current = true;

    const stored = getStoredToken();
    if (!stored) {
      setIsLoading(false);
      return;
    }
    tokenRef.current = stored;
    setTokenState(stored);
    getAdminProfile()
      .then(({ data }) => {
        setProfile(data);
        setBootstrapMode(false);
      })
      .catch(() => {
        // Stored token is invalid, clear it
        clearSession();
        setToken(null);
        setBootstrapMode(false);
      })
      .finally(() => setIsLoading(false));
  }, [setToken]);

  const login = useCallback(async (newToken: string) => {
    storeToken(newToken);
    setToken(newToken);
    loginInProgress.current = true;
    try {
      const { data } = await getAdminProfile();
      setProfile(data);
      setBootstrapMode(false);
    } catch {
      setBootstrapMode(true);
    } finally {
      loginInProgress.current = false;
    }
  }, [setToken]);

  const logout = useCallback(async () => {
    try { await logoutAdmin(); } catch { /* always clear local */ }
    clearSession();
    setToken(null);
    setProfile(null);
    setBootstrapMode(false);
    queryClient.clear();
  }, [queryClient, setToken]);

  const updateProfile = useCallback((p: AdminSessionContextValue['profile']) => setProfile(p), []);

  const value = useMemo<AdminSessionContextValue>(
    () => ({
      token, profile, bootstrapMode,
      isAuthenticated: !!token && !bootstrapMode, isLoading,
      login, logout, setBootstrapMode, updateProfile,
    }),
    [token, profile, bootstrapMode, isLoading, login, logout, setBootstrapMode, updateProfile],
  );

  return (
    <AdminSessionContext.Provider value={value}>
      {children}
    </AdminSessionContext.Provider>
  );
}
