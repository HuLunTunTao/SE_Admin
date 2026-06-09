import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams, Link } from 'react-router-dom';
import { listOperationLogs } from '@/api/admin-api';
import { PageHeader } from '@/components/layout/PageHeader';
import { NotConnectedAction } from '@/components/feedback/NotConnected';
import { useToast } from '@/components/feedback/useToast';
import { formatUnixSeconds } from '@/utils/format';

export default function LogListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const action = searchParams.get('action') || '';
  const targetType = searchParams.get('target_type') || '';
  const page = Number(searchParams.get('page') || '1');
  const { showToast } = useToast();
  const [expanded, setExpanded] = useState<number | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'logs', { action, target_type: targetType, page, page_size: 20 }],
    queryFn: () => listOperationLogs({ action: action || undefined, target_type: targetType || undefined, page, page_size: 20 }).then(r => r.data),
  });

  const updateParams = (updates: Record<string, string>) => {
    const p = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([k, v]) => { if (v) p.set(k, v); else p.delete(k); });
    if (!updates.page) p.set('page', '1');
    setSearchParams(p);
  };

  const getTargetLink = (t: string, id: number | null) => {
    if (!id) return null;
    const map: Record<string, string> = { item: `/items/${id}`, user: `/users/${id}`, order: `/orders/${id}`, report: `/cases/reports/${id}`, appeal: `/cases/appeals/${id}` };
    return map[t] || null;
  };

  return (
    <div>
      <PageHeader title="操作日志" description="展示已记录的全部管理员操作日志" />
      <div className="bg-info-wash border border-info rounded-sm px-4 py-2.5 mb-4 text-[13px] text-info leading-relaxed">
        ⚠ 审计覆盖说明：当前登录、退出、资料查询和列表查询等操作不会进入操作日志。日志为 best-effort 写入，不保证覆盖每一次操作。当前不支持按管理员 ID、目标 ID 或时间范围筛选。
      </div>

      <div className="flex gap-2 mb-4">
        <select value={action} onChange={e => updateParams({ action: e.target.value })} className="h-9 px-2 border border-border-hairline rounded-sm text-[13px]">
          <option value="">全部操作</option>
          <option value="ban_user">封禁用户</option><option value="unban_user">解封用户</option>
          <option value="review_item">审核商品</option><option value="off_shelf_item">下架商品</option>
          <option value="handle_report">处理举报</option><option value="handle_appeal">处理申诉</option>
          <option value="close_order">关闭订单</option><option value="register_admin">新增管理员</option>
          <option value="delete_admin">删除管理员</option>
        </select>
        <select value={targetType} onChange={e => updateParams({ target_type: e.target.value })} className="h-9 px-2 border border-border-hairline rounded-sm text-[13px]">
          <option value="">全部类型</option>
          <option value="user">用户</option><option value="item">商品</option><option value="order">订单</option>
          <option value="report">举报</option><option value="appeal">申诉</option><option value="admin">管理员</option>
        </select>
        <div className="ml-auto" onClick={() => showToast('当前功能未接入', 'warning')}><NotConnectedAction label="导出日志" /></div>
      </div>

      <div className="bg-paper-surface border border-border-hairline rounded-sm">
        {isLoading ? <div className="p-10 text-center text-ink-muted">加载中…</div> :
          data?.list?.length ? data.list.map(log => (
            <div key={log.log_id} className="border-b border-border-hairline last:border-b-0">
              <div role="button" tabIndex={0} className="flex gap-4 px-4 py-2.5 text-[13px] items-center cursor-pointer" onClick={() => setExpanded(expanded === log.log_id ? null : log.log_id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setExpanded(expanded === log.log_id ? null : log.log_id); } }}>
                <span className="text-cau-green font-medium min-w-[100px]">{log.operation}</span>
                <span className="text-ink-secondary flex-1">
                  管理员 #{log.admin_id}
                  {getTargetLink(log.target_type, log.target_id) ? (
                    <Link to={getTargetLink(log.target_type, log.target_id)!} className="ml-3 text-cau-green" onClick={e => e.stopPropagation()}>{log.target_type} #{log.target_id}</Link>
                  ) : <span className="ml-3">{log.target_type} #{log.target_id}</span>}
                </span>
                <span className="text-ink-muted text-xs">{formatUnixSeconds(log.created_at)}</span>
              </div>
              {expanded === log.log_id && log.meta && (
                <div className="px-4 pb-3 text-xs text-ink-muted font-mono whitespace-pre-wrap bg-paper-bg">{JSON.stringify(log.meta, null, 2)}</div>
              )}
            </div>
          )) : <div className="p-10 text-center text-ink-muted">暂无操作日志</div>
        }
        {data && data.pagination.total > 20 && (
          <div className="flex justify-center gap-1 p-3">
            <button disabled={page <= 1} onClick={() => updateParams({ page: String(page - 1) })} className="px-3 py-1 border border-border-hairline rounded-sm cursor-pointer disabled:opacity-40">‹</button>
            <span className="px-3 py-1 text-[13px]">{page} / {Math.ceil(data.pagination.total / 20)}</span>
            <button disabled={page >= Math.ceil(data.pagination.total / 20)} onClick={() => updateParams({ page: String(page + 1) })} className="px-3 py-1 border border-border-hairline rounded-sm cursor-pointer disabled:opacity-40">›</button>
          </div>
        )}
      </div>
    </div>
  );
}
