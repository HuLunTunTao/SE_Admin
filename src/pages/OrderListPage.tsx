import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams, Link } from 'react-router-dom';
import { listOrders } from '@/api/admin-api';
import { queryKeys } from '@/api/query-keys';
import { DataTable } from '@/components/data-display/DataTable';
import { StatusBadge } from '@/components/data-display/StatusBadge';
import { PageHeader } from '@/components/layout/PageHeader';
import { formatUnixSeconds, formatPrice } from '@/utils/format';
import type { OrderListItem } from '@/api/types';
import type { Column } from '@/components/data-display/DataTable';

const COLUMNS: Column<OrderListItem>[] = [
  { key: 'id', header: '订单', render: r => <Link to={`/orders/${r.order_id}`} className="text-cau-green">#{r.order_id}</Link> },
  { key: 'item', header: '商品', render: r => r.item_name },
  { key: 'buyer', header: '买家', render: r => <span className="text-ink-muted">#{r.buyer_id}</span> },
  { key: 'seller', header: '卖家', render: r => <span className="text-ink-muted">#{r.seller_id}</span> },
  { key: 'price', header: '金额', render: r => formatPrice(r.price) },
  { key: 'status', header: '状态', render: r => <StatusBadge status={r.status} /> },
  { key: 'created', header: '创建时间', render: r => formatUnixSeconds(r.created_at) },
];

export default function OrderListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const status = searchParams.get('status') || '';
  const keyword = searchParams.get('keyword') || '';
  const page = Number(searchParams.get('page') || '1');
  const [kw, setKw] = useState(keyword);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: queryKeys.orders({ status, keyword, page, page_size: 20 }),
    queryFn: () => listOrders({ status: status || undefined, keyword: keyword || undefined, page, page_size: 20 }).then(r => r.data),
  });

  const updateParams = (updates: Record<string, string>) => {
    const p = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([k, v]) => { if (v) p.set(k, v); else p.delete(k); });
    if (!updates.page) p.set('page', '1');
    setSearchParams(p);
  };

  return (
    <div>
      <PageHeader title="订单管理" description="检索和治理所有订单" />
      <div className="mb-4 flex gap-2">
        <input className="h-9 px-3 border border-border-hairline rounded-sm text-sm bg-paper-bright flex-1 max-w-80 focus:outline-none focus:border-cau-green" placeholder="搜索订单…" value={kw} onChange={e => setKw(e.target.value)} onKeyDown={e => e.key === 'Enter' && updateParams({ keyword: kw })} />
        <button className="px-4 h-9 bg-cau-green text-white rounded-sm text-[13px] cursor-pointer" onClick={() => updateParams({ keyword: kw })}>搜索</button>
      </div>
      <DataTable columns={COLUMNS} data={data?.list} loading={isLoading} error={error ? '加载失败' : null} onRetry={() => refetch()}
        pagination={data ? { page, pageSize: 20, total: data.pagination.total, onPageChange: p => updateParams({ page: String(p) }) } : undefined} />
    </div>
  );
}
