import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams, Link } from 'react-router-dom';
import { listItems } from '@/api/admin-api';
import { queryKeys } from '@/api/query-keys';
import { DataTable } from '@/components/data-display/DataTable';
import { StatusBadge } from '@/components/data-display/StatusBadge';
import { PageHeader } from '@/components/layout/PageHeader';
import { formatUnixSeconds, formatPrice } from '@/utils/format';
import type { AdminItemDTO } from '@/api/types';
import type { Column } from '@/components/data-display/DataTable';

const STATUS_OPTIONS = [
  { value: 'pending_review', label: '待审核' }, { value: 'on_sale', label: '在售' },
  { value: 'reserved', label: '已锁定' }, { value: 'trading', label: '交易中' },
  { value: 'sold', label: '已售' }, { value: 'off_shelf', label: '已下架' },
  { value: 'rejected', label: '已拒绝' }, { value: '', label: '全部' },
];

export default function ItemListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const status = searchParams.get('status') || 'pending_review';
  const keyword = searchParams.get('keyword') || '';
  const page = Number(searchParams.get('page') || '1');
  const [kw, setKw] = useState(keyword);

  const from = `/items?${searchParams.toString()}`;
  const columns: Column<AdminItemDTO>[] = [
    { key: 'name', header: '商品', render: (r) => <Link to={`/items/${r.id}?from=${encodeURIComponent(from)}`} className="text-cau-green">{r.name}</Link> },
    { key: 'price', header: '价格', render: (r) => <span className="text-right">{formatPrice(r.price)}</span> },
    { key: 'status', header: '状态', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'seller', header: '卖家', render: (r) => <Link to={`/users/${r.seller_id}`} className="text-cau-green">{r.seller_nickname}</Link> },
    { key: 'created', header: '创建时间', render: (r) => formatUnixSeconds(r.created_at) },
  ];

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: queryKeys.items({ status, keyword, page, page_size: 20 }),
    queryFn: () => listItems({ status: status || undefined, keyword: keyword || undefined, page, page_size: 20 }).then(r => r.data),
  });

  const updateParams = (updates: Record<string, string>) => {
    const p = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([k, v]) => { if (v) p.set(k, v); else p.delete(k); });
    if (!updates.page) p.set('page', '1');
    setSearchParams(p);
  };

  const tabBtn = (value: string, label: string) => (
    <button key={value} onClick={() => updateParams({ status: value })}
      className={`px-3.5 py-1 border rounded-sm text-[13px] cursor-pointer transition-colors ${status === value ? 'bg-cau-green text-white border-cau-green' : 'bg-transparent text-ink-secondary border-border-hairline hover:border-cau-green hover:text-cau-green'}`}>
      {label}
    </button>
  );

  return (
    <div>
      <PageHeader title="商品管理" description="审核、下架、恢复商品" />
      <div className="mb-4">
        <div className="flex flex-wrap gap-1 mb-3">
          {STATUS_OPTIONS.map(opt => tabBtn(opt.value, opt.label))}
        </div>
        <div className="flex gap-2">
          <input className="h-9 px-3 border border-border-hairline rounded-sm text-sm bg-paper-bright flex-1 max-w-80 focus:outline-none focus:border-cau-green" placeholder="搜索商品名称…" value={kw} onChange={e => setKw(e.target.value)} onKeyDown={e => e.key === 'Enter' && updateParams({ keyword: kw })} />
          <button className="px-4 h-9 bg-cau-green text-white rounded-sm text-[13px] cursor-pointer" onClick={() => updateParams({ keyword: kw })}>搜索</button>
        </div>
      </div>
      <DataTable columns={columns} data={data?.items} loading={isLoading} error={error ? '加载失败' : null} onRetry={() => refetch()}
        pagination={data ? { page, pageSize: 20, total: data.pagination.total, onPageChange: p => updateParams({ page: String(p) }) } : undefined} />
    </div>
  );
}
