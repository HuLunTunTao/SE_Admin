import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { RequireAdmin } from '@/auth/RequireAdmin';

const LoginPage = lazy(() => import('@/pages/LoginPage'));
const BootstrapPage = lazy(() => import('@/pages/BootstrapPage'));
const DashboardPage = lazy(() => import('@/pages/DashboardPage'));
const ItemListPage = lazy(() => import('@/pages/ItemListPage'));
const ItemDetailPage = lazy(() => import('@/pages/ItemDetailPage'));
const UserListPage = lazy(() => import('@/pages/UserListPage'));
const UserDetailPage = lazy(() => import('@/pages/UserDetailPage'));
const CaseListPage = lazy(() => import('@/pages/CaseListPage'));
const AppealDetailPage = lazy(() => import('@/pages/AppealDetailPage'));
const ReportDetailPage = lazy(() => import('@/pages/ReportDetailPage'));
const DisputeDetailPage = lazy(() => import('@/pages/DisputeDetailPage'));
const OrderListPage = lazy(() => import('@/pages/OrderListPage'));
const OrderDetailPage = lazy(() => import('@/pages/OrderDetailPage'));
const WalletListPage = lazy(() => import('@/pages/WalletListPage'));
const WalletDetailPage = lazy(() => import('@/pages/WalletDetailPage'));
const TransactionListPage = lazy(() => import('@/pages/TransactionListPage'));
const EscrowListPage = lazy(() => import('@/pages/EscrowListPage'));
const EscrowDetailPage = lazy(() => import('@/pages/EscrowDetailPage'));
const ImageListPage = lazy(() => import('@/pages/ImageListPage'));
const ImageDetailPage = lazy(() => import('@/pages/ImageDetailPage'));
const ConversationListPage = lazy(() => import('@/pages/ConversationListPage'));
const ConversationDetailPage = lazy(() => import('@/pages/ConversationDetailPage'));
const LogListPage = lazy(() => import('@/pages/LogListPage'));
const AnalyticsPage = lazy(() => import('@/pages/AnalyticsPage'));
const AdminManagePage = lazy(() => import('@/pages/AdminManagePage'));
const SettingsPage = lazy(() => import('@/pages/SettingsPage'));
const DiagnosticsPage = lazy(() => import('@/pages/DiagnosticsPage'));
const AiConfigPage = lazy(() => import('@/pages/AiConfigPage'));
const AiConversationListPage = lazy(() => import('@/pages/AiConversationListPage'));
const AiConversationDetailPage = lazy(() => import('@/pages/AiConversationDetailPage'));
const GlmEmbeddingTestPage = lazy(() => import('@/pages/GlmEmbeddingTestPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

function Lazy({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<div style={{ padding: 40, color: 'var(--ink-muted)' }}>加载中…</div>}>{children}</Suspense>;
}

export function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<Lazy><LoginPage /></Lazy>} />
      <Route path="/setup/bootstrap" element={<Lazy><BootstrapPage /></Lazy>} />

      <Route
        path="/"
        element={
          <RequireAdmin>
            <AdminLayout />
          </RequireAdmin>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Lazy><DashboardPage /></Lazy>} />

        <Route path="items" element={<Lazy><ItemListPage /></Lazy>} />
        <Route path="items/:itemId" element={<Lazy><ItemDetailPage /></Lazy>} />

        <Route path="users" element={<Lazy><UserListPage /></Lazy>} />
        <Route path="users/:userId" element={<Lazy><UserDetailPage /></Lazy>} />

        <Route path="cases" element={<Lazy><CaseListPage /></Lazy>} />
        <Route path="cases/appeals/:appealId" element={<Lazy><AppealDetailPage /></Lazy>} />
        <Route path="cases/reports/:reportId" element={<Lazy><ReportDetailPage /></Lazy>} />
        <Route path="cases/disputes/:orderId" element={<Lazy><DisputeDetailPage /></Lazy>} />

        <Route path="orders" element={<Lazy><OrderListPage /></Lazy>} />
        <Route path="orders/:orderId" element={<Lazy><OrderDetailPage /></Lazy>} />

        <Route path="finance/wallets" element={<Lazy><WalletListPage /></Lazy>} />
        <Route path="finance/wallets/:userId" element={<Lazy><WalletDetailPage /></Lazy>} />
        <Route path="finance/transactions" element={<Lazy><TransactionListPage /></Lazy>} />
        <Route path="finance/escrows" element={<Lazy><EscrowListPage /></Lazy>} />
        <Route path="finance/escrows/:orderId" element={<Lazy><EscrowDetailPage /></Lazy>} />

        <Route path="evidence/images" element={<Lazy><ImageListPage /></Lazy>} />
        <Route path="evidence/images/:imageId" element={<Lazy><ImageDetailPage /></Lazy>} />
        <Route path="evidence/conversations" element={<Lazy><ConversationListPage /></Lazy>} />
        <Route path="evidence/conversations/:conversationId" element={<Lazy><ConversationDetailPage /></Lazy>} />
        <Route path="evidence/ai-conversations" element={<Lazy><AiConversationListPage /></Lazy>} />
        <Route path="evidence/ai-conversations/:conversationId" element={<Lazy><AiConversationDetailPage /></Lazy>} />

        <Route path="logs" element={<Lazy><LogListPage /></Lazy>} />
        <Route path="analytics" element={<Lazy><AnalyticsPage /></Lazy>} />
        <Route path="admins" element={<Lazy><AdminManagePage /></Lazy>} />
        <Route path="settings" element={<Lazy><SettingsPage /></Lazy>} />
        <Route path="settings/diagnostics" element={<Lazy><DiagnosticsPage /></Lazy>} />
        <Route path="settings/ai-configs" element={<Lazy><AiConfigPage /></Lazy>} />
        <Route path="settings/glm-embedding" element={<Lazy><GlmEmbeddingTestPage /></Lazy>} />
      </Route>

      <Route path="*" element={<Lazy><NotFoundPage /></Lazy>} />
    </Routes>
  );
}
