import { apiGet, apiPost, apiGetRaw } from './client';
import type {
  AdminProfile,
  PaginatedResponse,
  AdminUserDTO,
  AdminUserDetailDTO,
  AdminItemDTO,
  AdminItemDetailDTO,
  AdminOrderDTO,
  AdminOrderDetailDTO,
  AdminReportDTO,
  AdminReportDetailDTO,
  AdminAppealDTO,
  AdminAppealDetailDTO,
  AdminPunishmentDTO,
  AdminOperationLogDTO,
  OverviewStats,
  TrendPoint,
  CategoryStat,
} from './types';

// ---- Auth ----
export async function loginAdmin(username: string, password: string) {
  return apiPost<{ token: string }>('/admin/login', { username, password });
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
  return apiPost<AdminProfile>('/admin/bootstrap', { username, password });
}

export async function registerAdmin(username: string, password: string) {
  return apiPost<AdminProfile>('/admin/register', { username, password });
}

export async function deleteAdmin(adminId: number) {
  return apiPost<null>(`/admin/${adminId}/delete`);
}

// ---- Users ----
export async function listUsers(params: {
  status?: string;
  keyword?: string;
  page: number;
  page_size: number;
}) {
  return apiGet<PaginatedResponse<AdminUserDTO>>('/admin/users', params as Record<string, string | number | undefined>);
}

export async function getUser(userId: number | string) {
  return apiGet<AdminUserDetailDTO>(`/admin/users/${userId}`);
}

export async function banUser(userId: number | string, reason: string, duration: number) {
  return apiPost<null>(`/admin/users/${userId}/ban`, { reason, duration });
}

export async function unbanUser(userId: number | string) {
  return apiPost<null>(`/admin/users/${userId}/unban`);
}

export async function listUserPunishments(userId: number | string, page: number, page_size: number) {
  return apiGet<PaginatedResponse<AdminPunishmentDTO>>(`/admin/users/${userId}/punishments`, { page, page_size });
}

export async function listUserItems(
  userId: number | string,
  params: { status?: string; keyword?: string; page: number; page_size: number },
) {
  return apiGet<PaginatedResponse<AdminItemDTO>>(`/admin/users/${userId}/items`, params as Record<string, string | number | undefined>);
}

export async function listUserOrders(
  userId: number | string,
  params: { role?: string; page: number; page_size: number },
) {
  return apiGet<PaginatedResponse<AdminOrderDTO>>(`/admin/users/${userId}/orders`, params as Record<string, string | number | undefined>);
}

// ---- Items ----
export async function listItems(params: {
  status?: string;
  category?: string;
  keyword?: string;
  page: number;
  page_size: number;
}) {
  return apiGet<PaginatedResponse<AdminItemDTO>>('/admin/items', params as Record<string, string | number | undefined>);
}

export async function getItem(itemId: number | string) {
  return apiGet<AdminItemDetailDTO>(`/admin/items/${itemId}`);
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
  status?: string;
  keyword?: string;
  page: number;
  page_size: number;
}) {
  return apiGet<PaginatedResponse<AdminOrderDTO>>('/admin/orders', params as Record<string, string | number | undefined>);
}

export async function getOrder(orderId: number | string) {
  return apiGet<AdminOrderDetailDTO>(`/admin/orders/${orderId}`);
}

export async function closeOrder(orderId: number | string, reason: string) {
  return apiPost<null>(`/admin/orders/${orderId}/close`, { reason });
}

// ---- Reports ----
export async function listReports(params: { status?: string; page: number; page_size: number }) {
  return apiGet<PaginatedResponse<AdminReportDTO>>('/admin/reports', params as Record<string, string | number | undefined>);
}

export async function getReport(reportId: number | string) {
  return apiGet<AdminReportDetailDTO>(`/admin/reports/${reportId}`);
}

export async function handleReport(reportId: number | string, action: 'accept' | 'reject', note?: string) {
  return apiPost<null>(`/admin/reports/${reportId}/handle`, { action, note });
}

// ---- Appeals ----
export async function listAppeals(params: { status?: string; page: number; page_size: number }) {
  return apiGet<PaginatedResponse<AdminAppealDTO>>('/admin/appeals', params as Record<string, string | number | undefined>);
}

export async function getAppeal(appealId: number | string) {
  return apiGet<AdminAppealDetailDTO>(`/admin/appeals/${appealId}`);
}

export async function handleAppeal(appealId: number | string, action: 'approve' | 'reject', admin_note?: string) {
  return apiPost<null>(`/admin/appeals/${appealId}/handle`, { action, admin_note });
}

// ---- Operation Logs ----
export async function listOperationLogs(params: {
  action?: string;
  target_type?: string;
  page: number;
  page_size: number;
}) {
  return apiGet<PaginatedResponse<AdminOperationLogDTO>>('/admin/operation_logs', params as Record<string, string | number | undefined>);
}

// ---- Statistics ----
export async function getOverview(start_date: string, end_date: string) {
  return apiGet<OverviewStats>('/admin/statistics/overview', { start_date, end_date });
}

export async function getTrends(
  metric: string,
  granularity: string,
  start_date: string,
  end_date: string,
) {
  return apiGet<TrendPoint[]>('/admin/statistics/trends', { metric, granularity, start_date, end_date });
}

export async function getCategories(start_date: string, end_date: string, limit?: number) {
  return apiGet<CategoryStat[]>('/admin/statistics/categories', { start_date, end_date, limit });
}

// ---- Diagnostics ----
export async function adminTest() {
  return apiGetRaw('/admin/test');
}
