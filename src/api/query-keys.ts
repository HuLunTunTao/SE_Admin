export const queryKeys = {
  // Dashboard
  overview: (start: string, end: string) => ['admin', 'overview', start, end] as const,
  pendingItems: ['admin', 'items', { status: 'pending_review', page: 1, page_size: 1 }] as const,
  pendingAppeals: ['admin', 'appeals', { status: 'pending', page: 1, page_size: 1 }] as const,
  pendingReports: ['admin', 'reports', { status: 'pending', page: 1, page_size: 1 }] as const,
  disputedOrders: ['admin', 'orders', { status: 'disputed', page: 1, page_size: 1 }] as const,

  // Items
  items: (filters: Record<string, string | number | undefined>) => ['admin', 'items', filters] as const,
  item: (id: number | string) => ['admin', 'item', String(id)] as const,

  // Users
  users: (filters: Record<string, string | number | undefined>) => ['admin', 'users', filters] as const,
  user: (id: number | string) => ['admin', 'user', String(id)] as const,
  userPunishments: (id: number | string) => ['admin', 'user', String(id), 'punishments'] as const,
  userItems: (id: number | string, filters?: Record<string, string | number | undefined>) =>
    ['admin', 'user', String(id), 'items', filters ?? {}] as const,
  userOrders: (id: number | string, filters?: Record<string, string | number | undefined>) =>
    ['admin', 'user', String(id), 'orders', filters ?? {}] as const,

  // Orders
  orders: (filters: Record<string, string | number | undefined>) => ['admin', 'orders', filters] as const,
  order: (id: number | string) => ['admin', 'order', String(id)] as const,

  // Reports
  reports: (filters: Record<string, string | number | undefined>) => ['admin', 'reports', filters] as const,
  report: (id: number | string) => ['admin', 'report', String(id)] as const,

  // Appeals
  appeals: (filters: Record<string, string | number | undefined>) => ['admin', 'appeals', filters] as const,
  appeal: (id: number | string) => ['admin', 'appeal', String(id)] as const,

  // Logs
  logs: (filters: Record<string, string | number | undefined>) => ['admin', 'logs', filters] as const,

  // Analytics
  trends: (metric: string, granularity: string, start: string, end: string) =>
    ['admin', 'trends', metric, granularity, start, end] as const,
  categories: (start: string, end: string) => ['admin', 'categories', start, end] as const,

  // Profile
  profile: ['admin', 'profile'] as const,

  // Wallet & Transactions
  wallets: (filters: Record<string, string | number | undefined>) => ['admin', 'wallets', filters] as const,
  wallet: (id: number | string) => ['admin', 'wallet', String(id)] as const,
  transactions: (filters: Record<string, string | number | undefined>) => ['admin', 'transactions', filters] as const,

  // AI Conversations (审计)
  aiConversations: (filters: Record<string, string | number | undefined>) => ['admin', 'ai-conversations', filters] as const,
  aiConversation: (id: number | string) => ['admin', 'ai-conversation', String(id)] as const,
  aiConversationMessages: (id: number | string, filters?: Record<string, string | number | undefined>) =>
    ['admin', 'ai-conversation', String(id), 'messages', filters ?? {}] as const,
  aiAgentRuns: (id: number | string) => ['admin', 'ai-conversation', String(id), 'runs'] as const,
  aiAgentRun: (convId: number | string, runId: number | string) =>
    ['admin', 'ai-conversation', String(convId), 'runs', String(runId)] as const,

  // Diagnostics
  health: ['health'] as const,
  adminTest: ['admin', 'test'] as const,

  // Banned Keywords
  bannedKeywords: (filters?: Record<string, string | number | undefined>) =>
    ['admin', 'banned-keywords', filters ?? {}] as const,

  // Admins & Roles
  admins: (filters?: Record<string, string | number | undefined>) =>
    ['admin', 'admins', filters ?? {}] as const,
  roles: ['admin', 'roles'] as const,

  // Image governance
  adminImages: (filters?: Record<string, string | number | undefined>) =>
    ['admin', 'images', filters ?? {}] as const,

  // Category management
  adminCategories: ['admin', 'categories'] as const,

  // Review governance
  adminReviews: (filters?: Record<string, string | number | undefined>) =>
    ['admin', 'reviews', filters ?? {}] as const,
};
