import { apiGet, apiPost, apiPut, apiDelete, apiPostBlob } from './client';
import type {
  AdminLoginData,
  AdminProfile,
  AdminCreated,
  PaginatedResponse,
  UserListItem,
  UserDetail,
  UserBanResult,
  UserUnbanResult,
  UserEmailUnverifyResult,
  ItemListItem,
  ItemDetail,
  OrderListItem,
  OrderDetail,
  UserOrderListItem,
  ReportListItem,
  ReportDetail,
  AppealListItem,
  AppealDetail,
  Punishment,
  OperationLog,
  OverviewStats,
  TrendPoint,
  CategoryStat,
  AiProvider,
  CreateAiProviderInput,
  UpdateAiProviderInput,
  AiProviderTestResult,
  GlmEmbeddingTestResult,
  ConversationListItem,
  MessageItem,
  WalletListItem,
  WalletDetail,
  WalletAdjustInput,
  WalletAdjustResult,
  TransactionListItem,
  ResolveDisputeInput,
  AiConversationListItem,
  AiConversationMessage,
  AiAgentRunSummary,
  AiToolExecution,
  BannedKeyword,
  AdminListItem,
  Role,
  CategoryItem,
  ReviewListItem,
  ImageListItem,
} from './types';

// ---- Auth ----
export async function loginAdmin(username: string, password: string) {
  return apiPost<AdminLoginData>('/admin/login', { username, password });
}

export async function logoutAdmin() {
  return apiPost<null>('/admin/logout');
}

export async function getAdminProfile() {
  return apiGet<AdminProfile>('/admin/profile');
}

export async function changeAdminPassword(old_password: string, new_password: string) {
  return apiPost<null>('/admin/change_password', { old_password, new_password });
}

export async function bootstrapAdmin(username: string, password: string) {
  return apiPost<AdminCreated>('/admin/bootstrap', { username, password });
}

export async function registerAdmin(username: string, password: string) {
  return apiPost<AdminCreated>('/admin/register', { username, password });
}

export async function deleteAdmin(adminId: number) {
  return apiPost<null>(`/admin/${adminId}/delete`);
}

// ---- Users ----
export async function listUsers(params: {
  status?: string; keyword?: string; page: number; page_size: number;
}) {
  return apiGet<PaginatedResponse<UserListItem>>('/admin/users', params as Record<string, string | number | undefined>);
}

export async function getUser(userId: number | string) {
  return apiGet<UserDetail>(`/admin/users/${userId}`);
}

export async function banUser(userId: number | string, reason: string, duration: number) {
  return apiPost<UserBanResult>(`/admin/users/${userId}/ban`, { reason, duration });
}

export async function unbanUser(userId: number | string) {
  return apiPost<UserUnbanResult>(`/admin/users/${userId}/unban`);
}

// 撤销用户邮箱验证(调试用):置空 email + emailVerifiedAt
export async function revokeEmailVerification(userId: number | string) {
  return apiPost<UserEmailUnverifyResult>(`/admin/users/${userId}/revoke-email-verification`);
}

export async function listUserPunishments(userId: number | string, page: number, page_size: number) {
  return apiGet<PaginatedResponse<Punishment>>(`/admin/users/${userId}/punishments`, { page, page_size });
}

export async function listUserItems(
  userId: number | string,
  params: { status?: string; keyword?: string; page: number; page_size: number },
) {
  return apiGet<PaginatedResponse<ItemListItem>>(`/admin/users/${userId}/items`, params as Record<string, string | number | undefined>);
}

export async function listUserOrders(
  userId: number | string,
  params: { role?: string; page: number; page_size: number },
) {
  return apiGet<PaginatedResponse<UserOrderListItem>>(`/admin/users/${userId}/orders`, params as Record<string, string | number | undefined>);
}

// ---- Items ----
export async function listItems(params: {
  status?: string; category?: string; keyword?: string; page: number; page_size: number;
}) {
  return apiGet<PaginatedResponse<ItemListItem>>('/admin/items', params as Record<string, string | number | undefined>);
}

export async function getItem(itemId: number | string) {
  return apiGet<ItemDetail>(`/admin/items/${itemId}`);
}

export async function reviewItem(itemId: number | string, action: 'approve' | 'reject', reason?: string) {
  return apiPost<null>(`/admin/items/${itemId}/review`, { action, reason });
}

export async function offShelfItem(itemId: number | string, reason?: string) {
  return apiPost<null>(`/admin/items/${itemId}/off_shelf`, { reason });
}

export async function restoreItem(itemId: number | string) {
  return apiPost<null>(`/admin/items/${itemId}/restore`);
}

// ---- Orders ----
export async function listOrders(params: {
  status?: string; keyword?: string; page: number; page_size: number;
}) {
  return apiGet<PaginatedResponse<OrderListItem>>('/admin/orders', params as Record<string, string | number | undefined>);
}

export async function getOrder(orderId: number | string) {
  return apiGet<OrderDetail>(`/admin/orders/${orderId}`);
}

export async function closeOrder(orderId: number | string, reason: string) {
  return apiPost<null>(`/admin/orders/${orderId}/close`, { reason });
}

export async function markDisputed(orderId: number | string, reason: string) {
  return apiPost<OrderDetail>(`/admin/orders/${orderId}/mark_disputed`, { reason });
}

export async function resolveDispute(orderId: number | string, data: ResolveDisputeInput) {
  return apiPost<OrderDetail>(`/admin/orders/${orderId}/resolve_dispute`, data);
}

// ---- Reports ----
export async function listReports(params: { status?: string; page: number; page_size: number }) {
  return apiGet<PaginatedResponse<ReportListItem>>('/admin/reports', params as Record<string, string | number | undefined>);
}

export async function getReport(reportId: number | string) {
  return apiGet<ReportDetail>(`/admin/reports/${reportId}`);
}

export async function handleReport(reportId: number | string, action: 'accept' | 'reject', note?: string) {
  return apiPost<null>(`/admin/reports/${reportId}/handle`, { action, note });
}

// ---- Appeals ----
export async function listAppeals(params: { status?: string; page: number; page_size: number }) {
  return apiGet<PaginatedResponse<AppealListItem>>('/admin/appeals', params as Record<string, string | number | undefined>);
}

export async function getAppeal(appealId: number | string) {
  return apiGet<AppealDetail>(`/admin/appeals/${appealId}`);
}

export async function handleAppeal(appealId: number | string, action: 'approve' | 'reject', admin_note?: string) {
  return apiPost<null>(`/admin/appeals/${appealId}/handle`, { action, admin_note });
}

// ---- Operation Logs ----
export async function listOperationLogs(params: {
  action?: string; target_type?: string; page: number; page_size: number;
}) {
  return apiGet<PaginatedResponse<OperationLog>>('/admin/operation_logs', params as Record<string, string | number | undefined>);
}

// ---- Statistics ----
export async function getOverview(start_date: string, end_date: string) {
  return apiGet<OverviewStats>('/admin/statistics/overview', { start_date, end_date });
}

export async function getTrends(metric: string, granularity: string, start_date: string, end_date: string) {
  return apiGet<TrendPoint[]>('/admin/statistics/trends', { metric, granularity, start_date, end_date });
}

export async function getCategories(start_date: string, end_date: string, limit?: number) {
  return apiGet<CategoryStat[]>('/admin/statistics/categories', { start_date, end_date, limit });
}

// ─── AI Providers ───────────────────────────────────────────────────────

export async function listAiProviders() {
  return apiGet<PaginatedResponse<AiProvider>>('/admin/ai-providers');
}

export async function createAiProvider(data: CreateAiProviderInput) {
  return apiPost<AiProvider>('/admin/ai-providers', data);
}

export async function updateAiProvider(id: number, data: UpdateAiProviderInput) {
  return apiPost<AiProvider>(`/admin/ai-providers/${id}/update`, data);
}

export async function deleteAiProvider(id: number) {
  return apiPost<null>(`/admin/ai-providers/${id}/delete`);
}

// ─── Conversations (Dispute Evidence) ──────────────────────────────────

export async function listOrderConversations(orderId: number) {
  return apiGet<PaginatedResponse<ConversationListItem>>(`/admin/orders/${orderId}/conversations`);
}

export async function listConversationMessages(orderId: number, conversationId: number) {
  return apiGet<PaginatedResponse<MessageItem>>(`/admin/orders/${orderId}/conversations/${conversationId}/messages`);
}

export async function hideMessage(orderId: number, conversationId: number, messageId: number) {
  return apiPost<null>(`/admin/orders/${orderId}/conversations/${conversationId}/messages/${messageId}/hide`);
}

export async function testAiProvider(id: number) {
  return apiPost<AiProviderTestResult>(`/admin/ai-providers/${id}/test`);
}

// ─── AI Provider Feature Binding ─────────────────────────────────────

export async function getProviderFeatures(providerId: number) {
  return apiGet<Array<{ providerId: number; feature: string; isActive: boolean; priority: number }>>(`/admin/ai-providers/${providerId}/features`);
}

export async function setProviderFeature(providerId: number, feature: string, isActive?: boolean, priority?: number) {
  return apiPost<{ providerId: number; feature: string; isActive: boolean; priority: number }>(`/admin/ai-providers/${providerId}/features`, { feature, is_active: isActive, priority });
}

// ─── GLM Embedding ───────────────────────────────────────────────────

export async function testGlmEmbedding(text: string, dimensions?: number) {
  return apiPost<GlmEmbeddingTestResult>('/admin/glm-embedding/test', { text, dimensions });
}

// ─── AI Conversations (审计) ───────────────────────────────────────────

export async function listAiConversations(params?: Record<string, string | number | undefined>) {
  return apiGet<PaginatedResponse<AiConversationListItem>>('/admin/ai/conversations', params);
}

export async function getAiConversation(conversationId: number) {
  return apiGet<AiConversationListItem>(`/admin/ai/conversations/${conversationId}`);
}

export async function listAiConversationMessages(conversationId: number, params?: Record<string, string | number | undefined>) {
  return apiGet<PaginatedResponse<AiConversationMessage>>(`/admin/ai/conversations/${conversationId}/messages`, params);
}

export async function listAiAgentRuns(conversationId: number) {
  return apiGet<AiAgentRunSummary[]>(`/admin/ai/conversations/${conversationId}/runs`);
}

export async function getAiAgentRun(conversationId: number, runId: number) {
  return apiGet<{ run: AiAgentRunSummary; tool_executions: AiToolExecution[] }>(`/admin/ai/conversations/${conversationId}/runs/${runId}`);
}

// ─── Wallet management ──────────────────────────────────────────────

export async function listWallets(params?: Record<string, string | number | undefined>) {
  return apiGet<PaginatedResponse<WalletListItem>>('/admin/wallets', params);
}

export async function getWallet(userId: number | string) {
  return apiGet<WalletDetail>(`/admin/wallets/${userId}`);
}

export async function adjustWalletBalance(
  userId: number | string,
  data: WalletAdjustInput,
) {
  return apiPost<WalletAdjustResult>(`/admin/wallets/${userId}/adjust`, data);
}

// ─── Transactions ───────────────────────────────────────────────────

export async function listTransactions(params?: Record<string, string | number | undefined>) {
  return apiGet<PaginatedResponse<TransactionListItem>>('/admin/transactions', params);
}

// ─── Item Reindex ────────────────────────────────────────────────────

export async function reindexItemText(itemId: number) {
  return apiPost<{ reindexed: boolean; item_id: number; type: string }>(`/admin/items/${itemId}/reindex-text`);
}

export async function reindexItemImage(itemId: number) {
  return apiPost<{ reindexed: boolean; item_id: number; type: string }>(`/admin/items/${itemId}/reindex-image`);
}

export async function reindexItemPreference(itemId: number) {
  return apiPost<{ reindexed: boolean; item_id: number; type: string }>(`/admin/items/${itemId}/reindex-preference`);
}

export async function reindexAllText(status?: string) {
  return apiPost<{ enqueued: number; total: number }>('/admin/items/reindex-all-text', { status });
}

export async function backfillMissingEmbeddings() {
  return apiPost<{ enqueued: number; total: number }>('/admin/items/backfill-missing-embeddings');
}

export async function reindexAllPreference(status?: string) {
  return apiPost<{ enqueued: number; total: number }>('/admin/items/reindex-all-preference', { status });
}

export async function backfillMissingPreferenceEmbeddings() {
  return apiPost<{ enqueued: number; total: number }>('/admin/items/backfill-missing-preference-embeddings');
}

export async function reindexAllImage(status?: string) {
  return apiPost<{ enqueued: number; total: number }>('/admin/items/reindex-all-image', { status });
}

export async function backfillMissingImageEmbeddings() {
  return apiPost<{ enqueued: number; total: number }>('/admin/items/backfill-missing-image-embeddings');
}

// ─── Banned Keywords ──────────────────────────────────────────────────

export async function listBannedKeywords(params?: {
  keyword?: string;
  page?: number;
  page_size?: number;
}) {
  return apiGet<PaginatedResponse<BannedKeyword>>('/admin/banned_keywords', params as Record<string, string | number | undefined>);
}

export async function createBannedKeyword(keyword: string) {
  return apiPost<BannedKeyword>('/admin/banned_keywords', { keyword });
}

export async function deleteBannedKeyword(keywordId: number) {
  return apiPost<null>(`/admin/banned_keywords/${keywordId}/delete`);
}

// ─── Admins (list / roles) ────────────────────────────────────────────

export async function listAdmins(params?: { page?: number; page_size?: number }) {
  // 后端返回标准分页 { list, pagination };兼容 Spec 文档中的 { admins } 形态。
  return apiGet<PaginatedResponse<AdminListItem> & { admins?: AdminListItem[] }>(
    '/admin/admins',
    params as Record<string, string | number | undefined>,
  );
}

export async function listRoles() {
  return apiGet<{ roles: Role[] }>('/admin/roles');
}

// ─── Image governance ─────────────────────────────────────────────────

export async function listImages(params?: {
  uploader_id?: number;
  mime_type?: string;
  status?: string;
  page?: number;
  page_size?: number;
}) {
  return apiGet<PaginatedResponse<ImageListItem>>(
    '/admin/images',
    params as Record<string, string | number | undefined>,
  );
}

export async function softDeleteImage(imageId: number, reason: string) {
  return apiPost<null>(`/admin/images/${imageId}/soft_delete`, { reason });
}

export async function restoreImage(imageId: number) {
  return apiPost<null>(`/admin/images/${imageId}/restore`);
}

// ─── Category management ──────────────────────────────────────────────

export async function listCategories() {
  return apiGet<{ categories: CategoryItem[] }>('/admin/categories');
}

export async function createCategory(data: {
  name: string;
  parent_id?: number | null;
  sort_order?: number;
}) {
  return apiPost<CategoryItem>('/admin/categories', data);
}

export async function updateCategory(
  categoryId: number,
  data: { name?: string; parent_id?: number | null; sort_order?: number },
) {
  return apiPut<CategoryItem>(`/admin/categories/${categoryId}`, data);
}

export async function deleteCategory(categoryId: number) {
  return apiDelete<null>(`/admin/categories/${categoryId}`);
}

// ─── Review governance ────────────────────────────────────────────────

export async function listReviews(params?: {
  status?: string;
  keyword?: string;
  page?: number;
  page_size?: number;
}) {
  return apiGet<PaginatedResponse<ReviewListItem>>(
    '/admin/reviews',
    params as Record<string, string | number | undefined>,
  );
}

export async function hideReview(reviewId: number, reason?: string) {
  return apiPost<null>(`/admin/reviews/${reviewId}/hide`, reason ? { reason } : {});
}

export async function restoreReview(reviewId: number) {
  return apiPost<null>(`/admin/reviews/${reviewId}/restore`);
}

// ─── Operation log export ─────────────────────────────────────────────

export interface ExportLogsInput {
  start_time: number;
  end_time: number;
  format: 'csv' | 'json';
  action?: string;
  target_type?: string;
}

/**
 * 导出操作日志并触发浏览器下载。
 * CSV 返回 text/csv;JSON 返回标准 envelope,下载时抽取 data.logs。
 */
export async function exportLogs(input: ExportLogsInput): Promise<number> {
  const { blob, contentType } = await apiPostBlob('/admin/logs/export', input);

  let downloadBlob = blob;
  let ext = input.format;
  let count = 0;

  if (input.format === 'json' || contentType.includes('application/json')) {
    const text = await blob.text();
    try {
      const parsed = JSON.parse(text) as { data?: { logs?: unknown[] } };
      const logs = parsed?.data?.logs ?? [];
      count = Array.isArray(logs) ? logs.length : 0;
      downloadBlob = new Blob([JSON.stringify(logs, null, 2)], {
        type: 'application/json',
      });
    } catch {
      downloadBlob = blob;
    }
    ext = 'json';
  } else {
    const text = await blob.text();
    // CSV：行数减去表头
    count = Math.max(0, text.split('\n').filter((l) => l.trim().length > 0).length - 1);
    downloadBlob = new Blob([text], { type: 'text/csv;charset=utf-8' });
    ext = 'csv';
  }

  const url = URL.createObjectURL(downloadBlob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `operation_logs_${input.start_time}_${input.end_time}.${ext}`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  return count;
}
