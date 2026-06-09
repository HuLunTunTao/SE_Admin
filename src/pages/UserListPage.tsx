import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams, Link } from 'react-router-dom';
import { listUsers } from '@/api/admin-api';
import { queryKeys } from '@/api/query-keys';
import { DataTable } from '@/components/data-display/DataTable';
import { StatusBadge } from '@/components/data-display/StatusBadge';
import { PageHeader } from '@/components/layout/PageHeader';
import { useToast } from '@/components/feedback/useToast';
import { formatUnixSeconds } from '@/utils/format';
import type { UserListItem } from '@/api/types';
import type { Column } from '@/components/data-display/DataTable';

const STATUS_OPTIONS = [
  { value: '', label: '全部' }, { value: 'active', label: '正常' }, { value: 'banned', label: '封禁' },
];
const COLUMNS: Column<UserListItem>[] = [
  { key: 'nickname', header: '用户', render: (r) => <Link to={`/users/${r.user_id}`} className="text-cau-green">{r.nickname}</Link> },
  { key: 'status', header: '状态', render: (r) => <StatusBadge status={r.status} /> },
  { key: 'created', header: '创建时间', render: (r) => formatUnixSeconds(r.created_at) },
  { key: 'action', header: '操作', render: (r) => <Link to={`/users/${r.user_id}`} className="text-cau-green">查看详情</Link> },
];

export default function UserListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const status = searchParams.get('status') || '';
  const keyword = searchParams.get('keyword') || '';
  const page = Number(searchParams.get('page') || '1');
  const [kw, setKw] = useState(keyword);
  const { showToast } = useToast();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: queryKeys.users({ status, keyword, page, page_size: 20 }),
    queryFn: () => listUsers({ status: status || undefined, keyword: keyword || undefined, page, page_size: 20 }).then(r => r.data),
  });

  const updateParams = (updates: Record<string, string>) => {
    const p = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([k, v]) => { if (v) p.set(k, v); else p.delete(k); });
    if (!updates.page) p.set('page', '1');
    setSearchParams(p);
  };

  return (
    <div>
      <PageHeader title="普通用户管理" description="检索、查看和管理普通用户"
        actions={<button className="px-3 py-1 border border-border-hairline rounded-sm text-[13px] text-ink-secondary cursor-pointer" onClick={() => showToast('当前功能未接入', 'warning')}>新增用户</button>} />
      <div className="mb-4">
        <div className="flex gap-1 mb-3">
          {STATUS_OPTIONS.map(opt => (
            <button key={opt.value} onClick={() => updateParams({ status: opt.value })}
              className={`px-3.5 py-1 border rounded-sm text-[13px] cursor-pointer ${status === opt.value ? 'bg-cau-green text-white border-cau-green' : 'bg-transparent text-ink-secondary border-border-hairline hover:border-cau-green hover:text-cau-green'}`}>{opt.label}</button>
          ))}
        </div>
        <div className="flex gap-2">
          <input className="h-9 px-3 border border-border-hairline rounded-sm text-sm bg-paper-bright flex-1 max-w-80 focus:outline-none focus:border-cau-green" placeholder="搜索用户昵称…" value={kw} onChange={e => setKw(e.target.value)} onKeyDown={e => e.key === 'Enter' && updateParams({ keyword: kw })} />
          <button className="px-4 h-9 bg-cau-green text-white rounded-sm text-[13px] cursor-pointer" onClick={() => updateParams({ keyword: kw })}>搜索</button>
        </div>
      </div>
      <DataTable columns={COLUMNS} data={data?.list} loading={isLoading} error={error ? '加载失败' : null} onRetry={() => refetch()}
        pagination={data ? { page, pageSize: 20, total: data.pagination.total, onPageChange: p => updateParams({ page: String(p) }) } : undefined} />
    </div>
  );
}
