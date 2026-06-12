import { useQuery } from '@tanstack/react-query';
import { useSearchParams, Link } from 'react-router-dom';
import { listOrders } from '@/api/admin-api';
import { queryKeys } from '@/api/query-keys';
import { DataTable } from '@/components/data-display/DataTable';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatusBadge } from '@/components/data-display/StatusBadge';
import { formatUnixSeconds } from '@/utils/format';
import type { OrderListItem } from '@/api/types';
import type { Column } from '@/components/data-display/DataTable';

const STATUS_OPTIONS = [
  { value: '', label: '全部托管中' },
  { value: 'escrowed', label: '已托管' },
  { value: 'shipped', label: '已发货' },
  { value: 'disputed', label: '争议中' },
];

const ESCROW_STATUS_LABELS: Record<string, string> = {
  held: '托管中',
  frozen: '已冻结',
  released: '已释放',
  refunded: '已退款',
};

function fmtBalance(cents: string): string {
  return `¥${cents}`;
}

const COLUMNS: Column<OrderListItem>[] = [
  {
    key: 'order_id',
    header: '订单',
    render: (r) => (
      <Link to={`/orders/${r.order_id}`} className="text-cau-green">#{r.order_id}</Link>
    ),
  },
  { key: 'item_name', header: '商品', render: (r) => r.item_name },
  { key: 'price', header: '金额', render: (r) => <span className="font-bold">{fmtBalance(r.price)}</span> },
  { key: 'status', header: '订单状态', render: (r) => <StatusBadge status={r.status} /> },
  {
    key: 'escrow_status',
    header: '托管状态',
    render: (r) => (
      <span className={`text-[12px] px-1.5 py-0.5 rounded-sm ${r.escrow_status === 'frozen' ? 'bg-cau-red-wash text-cau-red' : 'bg-cau-green-wash text-cau-green'}`}>
        {ESCROW_STATUS_LABELS[r.escrow_status ?? ''] ?? r.escrow_status ?? '—'}
      </span>
    ),
  },
  { key: 'created_at', header: '时间', render: (r) => formatUnixSeconds(r.created_at) },
  { key: 'action', header: '操作', render: (r) => <Link to={`/finance/escrows/${r.order_id}`} className="text-cau-green">资金详情</Link> },
];

export default function EscrowListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const status = searchParams.get('status') || '';
  const page = Number(searchParams.get('page') || '1');

  const filters: Record<string, string | number | undefined> = { status: status || undefined, page, page_size: 20 };

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: queryKeys.orders(filters),
    queryFn: () => listOrders(filters).then((r) => r.data),
  });

  const updateParams = (updates: Record<string, string>) => {
    const p = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([k, v]) => { if (v) p.set(k, v); else p.delete(k); });
    if (!updates.page) p.set('page', '1');
    setSearchParams(p);
  };

  return (
    <div>
      <PageHeader title="托管资金管理" description="查看处于托管中的订单及其资金状态" />
      <div className="bg-cau-gold-wash border border-cau-gold rounded-sm px-4 py-2.5 mb-4 text-[13px] text-cau-gold leading-relaxed">
        ⚠ 托管由订单状态机自动驱动，不支持独立于订单的资金操作。争议订单的资金处置请进入订单详情页操作。
      </div>
      <div className="mb-4">
        <div className="flex gap-1">
          {STATUS_OPTIONS.map((opt) => (
            <button key={opt.value} onClick={() => updateParams({ status: opt.value })}
              className={`px-3.5 py-1 border rounded-sm text-[13px] cursor-pointer ${status === opt.value ? 'bg-cau-green text-white border-cau-green' : 'bg-transparent text-ink-secondary border-border-hairline hover:border-cau-green hover:text-cau-green'}`}>
              {opt.label}
            </button>
          ))}
        </div>
      </div>
      <DataTable columns={COLUMNS} data={data?.list} loading={isLoading} error={error ? '加载失败' : null} onRetry={() => refetch()}
        emptyText="暂无托管中的订单"
        pagination={data ? { page, pageSize: 20, total: data.pagination.total, onPageChange: (p) => updateParams({ page: String(p) }) } : undefined} />
    </div>
  );
}
