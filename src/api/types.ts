// API response envelope: { code, message, data, request_id }
export interface ApiEnvelope<T> {
  code: number;
  message: string;
  data: T;
  request_id: string | null;
}

export type ApiErrorMessage =
  | 'invalid_params'
  | 'unauthorized'
  | 'forbidden'
  | 'not_found'
  | 'conflict'
  | 'internal_error'
  | 'network_error';

export interface ApiError {
  http_status: number | null;
  message: ApiErrorMessage;
  request_id: string | null;
  detail: string;
}

export interface PaginationMeta {
  page: number;
  page_size: number;
  total: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: PaginationMeta;
}

// ---- Admin ----
export interface AdminProfile {
  id: number;
  username: string;
  created_at: number;
}

// ---- User ----
export type UserStatus = 'active' | 'banned';

export interface AdminUserDTO {
  id: number;
  nickname: string;
  open_id: string;
  status: UserStatus;
  created_at: number;
  last_login_at: number | null;
}

export interface AdminUserDetailDTO extends AdminUserDTO {
  contact: string | null;
  campus_email: string | null;
  email_verified: boolean;
  item_count: number;
  order_count: number;
}

// ---- Item ----
export type ItemStatus =
  | 'pending_review'
  | 'on_sale'
  | 'reserved'
  | 'trading'
  | 'sold'
  | 'off_shelf'
  | 'rejected';

export interface AdminItemDTO {
  id: number;
  name: string;
  price: number;
  status: ItemStatus;
  category: string | null;
  created_at: number;
  seller_id: number;
  seller_nickname: string;
}

export interface AdminItemDetailDTO extends AdminItemDTO {
  description: string;
  condition: string | null;
  images: string[];
  reviewed_by: number | null;
  review_reason: string | null;
  updated_at: number;
}

// ---- Order ----
export type OrderStatus =
  | 'pending_payment'
  | 'escrowed'
  | 'shipped'
  | 'disputed'
  | 'completed'
  | 'cancelled'
  | 'refunded'
  | 'closed';

export interface AdminOrderDTO {
  id: number;
  buyer_id: number;
  buyer_nickname: string;
  seller_id: number;
  seller_nickname: string;
  item_id: number;
  item_name: string;
  amount: number;
  status: OrderStatus;
  created_at: number;
}

export interface AdminOrderDetailDTO extends AdminOrderDTO {
  updated_at: number;
  closed_reason: string | null;
  closed_by: number | null;
}

// ---- Report ----
export type ReportStatus = 'pending' | 'accepted' | 'rejected';

export interface AdminReportDTO {
  id: number;
  reporter_id: number;
  reporter_nickname: string;
  item_id: number;
  item_name: string;
  reason: string;
  status: ReportStatus;
  created_at: number;
}

export interface AdminReportDetailDTO extends AdminReportDTO {
  handled_by: number | null;
  handle_note: string | null;
  handled_at: number | null;
}

// ---- Appeal ----
export type AppealStatus = 'pending' | 'approved' | 'rejected';

export interface AdminAppealDTO {
  id: number;
  user_id: number;
  user_nickname: string;
  email: string;
  description: string;
  status: AppealStatus;
  created_at: number;
}

export interface AdminAppealDetailDTO extends AdminAppealDTO {
  evidence_images: string[];
  handled_by: number | null;
  admin_note: string | null;
  handled_at: number | null;
}

// ---- Punishment ----
export interface AdminPunishmentDTO {
  id: number;
  user_id: number;
  reason: string;
  duration_days: number;
  admin_id: number;
  created_at: number;
}

// ---- Operation Log ----
export interface AdminOperationLogDTO {
  id: number;
  admin_id: number;
  action: string;
  target_type: string;
  target_id: number | null;
  meta: Record<string, unknown> | null;
  created_at: number;
}

// ---- Statistics ----
export interface OverviewStats {
  new_users: number;
  new_items: number;
  completed_orders: number;
  gmv: number;
}

export interface TrendPoint {
  date: string;
  value: number;
}

export interface CategoryStat {
  category: string;
  count: number;
}

// ---- Diagnostics ----
export interface HealthResponse {
  status: string;
}
