import { Navigate, useLocation } from 'react-router-dom';
import { useAdminSession } from './useAdminSession';

export function RequireAdmin({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, token } = useAdminSession();
  const location = useLocation();

  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <p style={{ color: 'var(--ink-muted)' }}>加载中…</p>
      </div>
    );
  }

  if (!token) {
    return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />;
  }

  // Has token but not authenticated → could be bootstrap mode
  // The router handles bootstrap redirect separately
  if (!isAuthenticated && location.pathname !== '/setup/bootstrap') {
    return <Navigate to="/setup/bootstrap" replace />;
  }

  return <>{children}</>;
}
