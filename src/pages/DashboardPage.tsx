import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getOverview, listItems, listAppeals, listReports, listOrders, listOperationLogs } from '@/api/admin-api';
import { queryKeys } from '@/api/query-keys';
import { formatUnixSeconds, formatMoney } from '@/utils/format';
import { PageHeader } from '@/components/layout/PageHeader';
import { Package, Users, ShoppingCart, DollarSign, AlertTriangle, Mail, FileText } from 'lucide-react';
import { useAdminSession } from '@/auth/useAdminSession';

function getDateRange(days: number) {
  const end = new Date(); const start = new Date();
  start.setDate(start.getDate() - days);
  const fmt = (d: Date) => d.toISOString().split('T')[0];
  return { start: fmt(start), end: fmt(end) };
}

export default function DashboardPage() {
  const { profile } = useAdminSession();
  const { start, end } = getDateRange(30);
  const overview = useQuery({ queryKey: queryKeys.overview(start, end), queryFn: () => getOverview(start, end).then(r => r.data) });
  const pendingItems = useQuery({ queryKey: queryKeys.pendingItems, queryFn: () => listItems({ status: 'pending_review', page: 1, page_size: 1 }).then(r => r.data) });
  const pendingAppeals = useQuery({ queryKey: queryKeys.pendingAppeals, queryFn: () => listAppeals({ status: 'pending', page: 1, page_size: 1 }).then(r => r.data) });
  const pendingReports = useQuery({ queryKey: queryKeys.pendingReports, queryFn: () => listReports({ status: 'pending', page: 1, page_size: 1 }).then(r => r.data) });
  const disputed = useQuery({ queryKey: queryKeys.disputedOrders, queryFn: () => listOrders({ status: 'disputed', page: 1, page_size: 1 }).then(r => r.data) });
  const recentLogs = useQuery({ queryKey: ['admin', 'logs', { page: 1, page_size: 5 }], queryFn: () => listOperationLogs({ page: 1, page_size: 5 }).then(r => r.data) });

  return (
    <div>
      <PageHeader title="今日待办" description={`欢迎，${profile?.username || '管理员'}。以下是过去 30 天的平台概览和待处理事项。`} />

      <div className="grid grid-cols-4 gap-4 mb-8 max-md:grid-cols-2">
        {[
          { icon: Users, value: overview.data?.new_users, label: '新增用户' },
          { icon: Package, value: overview.data?.new_items, label: '新增商品' },
          { icon: ShoppingCart, value: overview.data?.completed_orders, label: '完成订单' },
          { icon: DollarSign, value: overview.data ? formatMoney(overview.data.gmv) : '—', label: 'GMV' },
        ].map((s) => (
          <div key={s.label} className="bg-paper-surface border border-border-hairline rounded-sm p-5 flex flex-col gap-1">
            <s.icon size={20} className="text-ink-muted" />
            <div className="font-serif text-[28px] font-bold text-ink-primary">{s.value ?? '—'}</div>
            <div className="text-[13px] text-ink-muted">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="mb-8">
        <h2 className="font-serif text-lg text-ink-primary mb-3">待处理事项</h2>
        <div className="grid grid-cols-4 gap-3 max-md:grid-cols-2">
          {[
            { to: '/items?status=pending_review', label: '待审核商品', count: pendingItems.data?.pagination.total, icon: AlertTriangle, c: 'text-cau-gold' },
            { to: '/cases?type=appeal&status=pending', label: '待处理邮箱申诉', count: pendingAppeals.data?.pagination.total, icon: Mail, c: 'text-cau-gold' },
            { to: '/cases?type=report&status=pending', label: '待处理商品举报', count: pendingReports.data?.pagination.total, icon: FileText, c: 'text-cau-gold' },
            { to: '/cases?type=dispute&status=disputed', label: '争议订单', count: disputed.data?.pagination.total, icon: AlertTriangle, c: 'text-danger' },
          ].map((t) => (
            <Link key={t.to} to={t.to} className="bg-paper-surface border border-border-hairline rounded-sm p-4 flex items-center gap-2.5 hover:border-cau-green no-underline">
              <t.icon size={18} className={`${t.c} shrink-0`} />
              <span className="text-sm text-ink-secondary flex-1">{t.label}</span>
              <span className="text-xl font-bold text-ink-primary">{t.count ?? '—'}</span>
            </Link>
          ))}
        </div>
      </div>

      <div>
        <h2 className="font-serif text-lg text-ink-primary mb-3">最近操作日志</h2>
        {recentLogs.data && recentLogs.data.list.length > 0 ? (
          <div className="bg-paper-surface border border-border-hairline rounded-sm">
            {recentLogs.data.list.map((log) => (
              <div key={log.log_id} className="flex items-center gap-4 px-4 py-2.5 border-b border-border-hairline text-[13px] last:border-b-0">
                <span className="text-cau-green font-medium min-w-20">{log.operation}</span>
                <span className="text-ink-secondary flex-1">{log.target_type} #{log.target_id}</span>
                <span className="text-ink-muted">管理员 #{log.admin_id}</span>
                <span className="text-ink-muted text-xs whitespace-nowrap">{formatUnixSeconds(log.created_at)}</span>
              </div>
            ))}
            <Link to="/logs" className="block px-4 py-2.5 text-[13px] text-cau-green text-center">查看全部 →</Link>
          </div>
        ) : <p className="text-sm text-ink-muted py-6">暂无操作日志</p>}
      </div>
    </div>
  );
}
