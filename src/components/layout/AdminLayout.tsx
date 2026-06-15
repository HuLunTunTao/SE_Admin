import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Package, Users, Scale, ShoppingCart,
  Wallet, FileSearch, BarChart3, Settings, ScrollText, Bot,
} from 'lucide-react';
import { useAdminSession } from '@/auth/useAdminSession';

const NAV_ITEMS = [
  {
    section: '内容与交易', items: [
      { to: '/items', label: '商品', icon: Package },
      { to: '/orders', label: '订单', icon: ShoppingCart },
    ],
  },
  {
    section: '用户与身份', items: [
      { to: '/users', label: '普通用户', icon: Users },
      { to: '/admins', label: '管理员', icon: Users },
    ],
  },
  {
    section: '申诉与争议', items: [
      { to: '/cases', label: '案件中心', icon: Scale },
    ],
  },
  {
    section: '资金与托管', items: [
      { to: '/finance/wallets', label: '钱包', icon: Wallet },
      { to: '/finance/transactions', label: '流水', icon: ScrollText },
      { to: '/finance/escrows', label: '托管', icon: Wallet },
    ],
  },
  {
    section: '沟通与证据', items: [
      { to: '/evidence/images', label: '图片治理', icon: FileSearch },
      { to: '/evidence/conversations', label: '争议取证', icon: FileSearch },
      { to: '/evidence/ai-conversations', label: 'AI 对话', icon: Bot },
    ],
  },
  {
    section: '系统与审计', items: [
      { to: '/logs', label: '操作日志', icon: ScrollText },
      { to: '/analytics', label: '统计分析', icon: BarChart3 },
      { to: '/settings', label: '系统设置', icon: Settings },
    ],
  },
];

export function AdminLayout() {
  const { profile, logout } = useAdminSession();
  const navigate = useNavigate();

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2.5 px-3 py-2.5 rounded-sm text-sm transition-colors cursor-pointer ${
      isActive ? 'bg-cau-green-wash text-cau-green font-semibold' : 'text-ink-secondary hover:bg-paper-bg hover:text-ink-primary'
    }`;

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="w-56 bg-paper-surface border-r border-border-hairline flex flex-col fixed top-0 left-0 bottom-0 z-50 max-lg:w-16 max-sm:hidden">
        <div className="h-14 flex items-center px-5 border-b border-border-hairline font-serif text-lg text-ink-primary font-bold tracking-wide max-lg:justify-center max-lg:px-0">
          SE Admin
        </div>
        <nav className="flex-1 overflow-y-auto py-3">
          <div className="px-3">
            <NavLink to="/dashboard" className={navLinkClass}>
              <LayoutDashboard className="w-[18px] h-[18px] shrink-0" />
              <span className="max-lg:hidden">今日待办</span>
            </NavLink>
          </div>
          {NAV_ITEMS.map((group) => (
            <div key={group.section} className="px-3">
              <div className="px-3 py-2 text-[11px] uppercase tracking-wider text-ink-muted font-semibold max-lg:hidden">
                {group.section}
              </div>
              {group.items.map((item) => (
                <NavLink key={item.to} to={item.to} className={navLinkClass}>
                  <item.icon className="w-[18px] h-[18px] shrink-0" />
                  <span className="max-lg:hidden">{item.label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
      </aside>

      {/* Main area */}
      <div className="flex-1 ml-56 flex flex-col min-w-0 max-lg:ml-16 max-sm:ml-0">
        {/* Topbar */}
        <header className="h-14 bg-paper-surface border-b border-border-hairline flex items-center justify-between px-6 sticky top-0 z-30">
          <div className="text-[13px] text-ink-muted" />
          <div className="flex items-center gap-4">
            <span className="text-[13px] text-ink-secondary">
              {profile ? `管理员: ${profile.username}` : ''}
            </span>
            <button
              className="text-[13px] text-ink-muted border border-border-hairline bg-transparent px-3 py-1 rounded-sm cursor-pointer hover:text-danger hover:border-danger"
              onClick={async () => { await logout(); navigate('/login'); }}
            >
              退出
            </button>
          </div>
        </header>
        <main className="flex-1 p-6 max-w-[1600px] w-full max-sm:p-4">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
