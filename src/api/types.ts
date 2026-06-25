// ---- API Envelope ----
// All responses: { code, message, data, request_id }
// Paginated: data = { list: T[], pagination: { page, page_size, total, total_pages } }

export interface ApiEnvelope<T> {
  code: number;
  message: string;
  data: T;
  request_id: string | null;
}

export type ApiErrorMessage =
  | 'invalid_params' | 'unauthorized' | 'forbidden'
  | 'not_found' | 'conflict' | 'internal_error' | 'network_error'
  | 'content_blocked';

export interface ApiError {
  http_status: number | null;
  message: ApiErrorMessage;
  request_id: string | null;
  detail: string;
}

// ---- Pagination ----
export interface Pagination {
  page: number;
  page_size: number;
  total: number;
  total_pages: number;
}

export interface PaginatedResponse<T> {
  list: T[];
  pagination: Pagination;
}

// ---- Admin Auth ----
export interface AdminLoginData {
  jwt: string;
  expires_in: number;
}

export interface AdminProfile {
  admin_id: number;
  username: string;
  created_at: number;
  last_login_at: number | null;
}

export interface AdminCreated {
  admin_id: number;
  username: string;
  created_at: number;
}

// ---- Admin management (list / roles) ----
export interface AdminListItem {
  admin_id: number;
  username: string;
  created_at: number;
  last_login_at: number | null;
}

export interface Role {
  role_id: number;
  name: string;
  permissions: string[];
}

// ---- User ----
export type UserStatus = 'active' | 'banned';

export interface UserListItem {
  user_id: number;
  nickname: string;
  status: UserStatus;
  created_at: number;
}

export interface UserDetail {
  user_id: number;
  open_id: string;
  nickname: string;
  avatar: string | null;
  contact: string | null;
  status: UserStatus;
  banned_reason: string | null;
  banned_until: number | null;
  created_at: number;
  on_sale_amount: number;
  sold_amount: number;
  total_sales: number;
  last_login_at: number | null;
  updated_at: number | null;
}

export interface UserBanResult {
  user_id: number;
  status: 'banned';
  banned_until: number | null;
}

export interface UserUnbanResult {
  user_id: number;
  status: 'active';
}

// 撤销邮箱验证(调试用):置空 email + emailVerifiedAt 后返回(均为 null)
export interface UserEmailUnverifyResult {
  user_id: number;
  email: string | null;
  email_verified_at: number | null;
}

// ---- Punishment ----
export interface Punishment {
  punishment_id: number;
  reason: string;
  duration: number; // -1 = permanent
  created_at: number;
}

// ---- Item ----
export type ItemStatus =
  | 'pending_review' | 'on_sale' | 'reserved'
  | 'trading' | 'sold' | 'off_shelf' | 'rejected';

export interface ItemListItem {
  item_id: number;
  name: string;
  status: ItemStatus;
  price: number;
  created_at: number;
}

export interface ItemDetail extends ItemListItem {
  seller_id: number;
  category: string;
  description: string;
  images: string[];
  condition: string;
  reviewed_by_admin_id: number | null;
}

// ---- Order ----
export type OrderStatus =
  | 'pending_payment' | 'escrowed' | 'shipped' | 'disputed'
  | 'completed' | 'cancelled' | 'refunded' | 'closed';

export interface OrderListItem {
  order_id: number;
  item_id: number;
  item_name: string;
  buyer_id: number;
  seller_id: number;
  status: OrderStatus;
  price: string; // "35.00"
  created_at: number;
  escrow_status?: string | null; // held/frozen/released/refunded
}

export interface OrderDetail extends OrderListItem {
  end_reason: string | null;
  closed_by_admin_id: number | null;
  escrow_amount?: string | null; // "35.00"
  buyer_nickname?: string;
  seller_nickname?: string;
}

export interface ResolveDisputeInput {
  dispute_result: 'rejected_continue' | 'complete_order' | 'refund_buyer' | 'platform_closed';
  fund_action?: 'refund_buyer' | 'complete_order';
  admin_note?: string;
}

// User-scoped order (GET /admin/users/:id/orders)
export type OrderRole = 'buyer' | 'seller';

export interface UserOrderListItem {
  order_id: number;
  item_id: number;
  item_name: string;
  role: OrderRole;
  status: OrderStatus;
  price: number;
  created_at: number;
}

// ---- Report ----
export type ReportStatus = 'pending' | 'accepted' | 'rejected';

export interface ReportListItem {
  report_id: number;
  item_id: number;
  item_name: string;
  reporter_id: number;
  reporter_nickname: string;
  reason: string;
  status: ReportStatus;
  created_at: number;
}

export interface ReportDetail extends ReportListItem {
  handled_by_admin_id: number | null;
  handled_at: number | null;
  admin_note: string | null;
  updated_at: number;
}

// ---- Appeal ----
export type AppealStatus = 'pending' | 'approved' | 'rejected';

export interface AppealListItem {
  appeal_id: number;
  user_id: number;
  user_nickname: string;
  email: string;
  status: AppealStatus;
  created_at: number;
}

export interface AppealDetail extends AppealListItem {
  description: string;
  evidence_image_ids: number[];
  evidence_images: string[];
  handled_by_admin_id: number | null;
  handled_at: number | null;
  admin_note: string | null;
  updated_at: number;
}

// ---- Operation Log ----
export type OperationTargetType =
  | 'admin'
  | 'user'
  | 'item'
  | 'order'
  | 'report'
  | 'appeal'
  | 'review'
  | 'image'
  | 'conversation'
  | 'message'
  | 'banned_keyword'
  | 'category'
  | 'wallet'
  | 'all';

export interface OperationLog {
  log_id: number;
  admin_id: number;
  operation: string;
  target_type: OperationTargetType;
  target_id: number;
  meta: Record<string, unknown> | null;
  created_at: number;
}

// ---- Statistics ----
export interface OverviewStats {
  new_users: number;
  new_items: number;
  completed_orders: number;
  gmv: string; // 后端 serializeAmount 返回元字符串,如 "18.50"
  active_users: number; // 登录活跃:lastLoginAt 落在区间的用户数
}

export interface TrendPoint {
  ts: number; // bucket start unix seconds
  value: number; // 计数类为整数;gmv 为「分」整数,展示时 /100
}

export interface CategoryStat {
  category: string;
  item_count: number;
  gmv: string; // 元字符串
}

// ---- Health ----
export interface HealthResponse {
  status: string;
}

// ---- Wallet ----
export interface WalletListItem {
  user_id: number;
  nickname: string;
  available_balance: string; // "1000.00"
  frozen_balance: string;
  status: string;
  updated_at: number;
}

export interface WalletDetail {
  user_id: number;
  nickname: string;
  available_balance: string;
  frozen_balance: string;
  status: string;
  created_at: number;
  updated_at: number;
}

export interface WalletAdjustInput {
  amount: string; // "100.00"
  reason: string;
}

export interface WalletAdjustResult {
  previous_balance: string;
  new_balance: string;
  adjust_amount: string;
}

export interface TransactionListItem {
  transaction_id: number;
  user_id: number;
  order_id: number | null;
  type: string; // payment_hold | settlement | refund | admin_adjust
  amount: string; // "20.00"
  balance_after: string;
  reason: string | null;
  created_at: number;
}

export interface EscrowListItem {
  escrow_id: number;
  order_id: number;
  buyer_id: number;
  seller_id: number;
  amount: number;
  status: string;
  created_at: number;
  updated_at: number;
}

export interface EscrowDetail {
  escrow_id: number;
  order_id: number;
  buyer_id: number;
  seller_id: number;
  amount: number;
  status: string;
  released_at: number | null;
  created_at: number;
  updated_at: number;
}

export interface ImageListItem {
  image_id: number;
  filename: string;
  mime_type: string;
  size: number;
  uploader_id: number;
  status: string;
  ref_count: number;
  created_at: number;
}

// ---- Category management ----
export interface CategoryItem {
  category_id: number;
  name: string;
  parent_id: number | null;
  sort_order: number;
}

// ---- Review governance ----
export interface ReviewListItem {
  review_id: number;
  order_id: number;
  item_id: number;
  item_name: string;
  reviewer_id: number;
  reviewer_nickname: string;
  description_score: number;
  communication_score: number;
  fulfillment_score: number;
  content: string;
  hidden: boolean;
  hidden_by_admin_id: number | null;
  created_at: number;
}

export interface ImageDetail {
  image_id: number;
  filename: string;
  mime_type: string;
  size: number;
  url: string;
  storage_key: string;
  dimensions: { width: number; height: number } | null;
  uploader_id: number;
  status: string;
  created_at: number;
  etag: string | null;
}

export interface ConversationListItem {
  conversation_id: number;
  order_id: number;
  buyer_id: number;
  seller_id: number;
  message_count: number;
  status: string;
  created_at: number;
}

export interface MessageItem {
  message_id: number;
  sender_type: 'buyer' | 'seller';
  sender_id: number;
  content: string;
  hidden: boolean;
  created_at: number;
}

// ─── AI Provider ────────────────────────────────────────────────────────

export interface AiProvider {
  id: number;
  name: string;
  base_url: string;
  model_name: string;
  has_vision: boolean;
  is_active: boolean;
  supports_tools: boolean;
  created_at: number;
  updated_at: number;
}

export interface CreateAiProviderInput {
  name: string;
  api_key: string;
  base_url: string;
  model_name: string;
  has_vision?: boolean;
  is_active?: boolean;
}

export interface UpdateAiProviderInput {
  name?: string;
  api_key?: string;
  base_url?: string;
  model_name?: string;
  has_vision?: boolean;
  is_active?: boolean;
  supports_tools?: boolean;
}

export interface AiProviderTestResult {
  model: string;
  latency_ms: number;
  response: string;
}

// ─── AI Conversations (审计) ─────────────────────────────────────────────────

export interface AiConversationListItem {
  conversation_id: number;
  user_id: number;
  user_nickname: string;
  title: string;
  status: string;
  message_count: number;
  last_message_at: number;
  created_at: number;
}

export interface AiConversationMessage {
  message_id: number;
  role: 'user' | 'assistant';
  content_markdown: string;
  status: string;
  retrieved_item_ids: number[];
  error_code: string | null;
  created_at: number;
}

export interface AiAgentRunSummary {
  run_id: number;
  assistant_message_id: number;
  status: string;
  model_name: string | null;
  model_call_count: number;
  tool_call_count: number;
  stop_reason: string | null;
  started_at: number | null;
  completed_at: number | null;
}

export interface AiToolExecution {
  tool_execution_id: number;
  tool_call_id: string;
  tool_name: string;
  arguments_json: unknown;
  status: string;
  result_summary_json: unknown | null;
  duration_ms: number | null;
}

// ─── Banned Keywords ────────────────────────────────────────────────────

export interface BannedKeyword {
  keyword_id: number;
  keyword: string;
  created_at: number;
}
