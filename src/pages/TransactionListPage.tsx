import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams, Link } from 'react-router-dom';
import { listTransactions } from '@/api/admin-api';
import { queryKeys } from '@/api/query-keys';
import { DataTable } from '@/components/data-display/DataTable';
import { PageHeader } from '@/components/layout/PageHeader';
import { formatUnixSeconds } from '@/utils/format';
import type { TransactionListItem } from '@/api/types';
import type { Column } from '@/components/data-display/DataTable';

const TX_TYPES = [
  { value: '', label: '全部类型' },
  { value: 'payment_hold', label: '付款' },
  { value: 'settlement', label: '结算' },
  { value: 'refund', label: '退款' },
  { value: 'admin_adjust', label: '调额' },
];

function fmtBalance(cents: string): string {
  return `¥${cents}`;
}

const TX_TYPE_LABELS: Record<string, string> = {
  payment_hold: '付款',
  settlement: '结算',
  refund: '退款',
  admin_adjust: '调额',
};

const COLUMNS: Column<TransactionListItem>[] = [
  { key: 'transaction_id', header: '流水 ID', render: (r) => r.transaction_id },
  {
    key: 'user_id',
    header: '用户',
    render: (r) => (
      <Link to={`/finance/wallets/${r.user_id}`} className="text-cau-green">
        用户 #{r.user_id}
      </Link>
    ),
  },
  {
    key: 'order_id',
    header: '订单',
    render: (r) =>
      r.order_id ? (
        <Link to={`/orders/${r.order_id}`} className="text-cau-green">
          #{r.order_id}
        </Link>
      ) : (
        <span className="text-ink-muted">—</span>
      ),
  },
  {
    key: 'type',
    header: '类型',
    render: (r) => (
      <span className="text-[12px] px-1.5 py-0.5 rounded-sm bg-cau-green-wash text-cau-green">
        {TX_TYPE_LABELS[r.type] ?? r.type}
      </span>
    ),
  },
  {
    key: 'amount',
    header: '金额',
    className: 'text-right',
    render: (r) => (
      <span
        className={`font-bold ${
          r.type === 'payment_hold' ? 'text-cau-red' : 'text-cau-green'
        }`}
      >
        {r.type === 'payment_hold' ? '-' : '+'}
        {fmtBalance(r.amount)}
      </span>
    ),
  },
  {
    key: 'balance_after',
    header: '变更后余额',
    className: 'text-right',
    render: (r) => (
      <span className="text-ink-muted">{fmtBalance(r.balance_after)}</span>
    ),
  },
  {
    key: 'reason',
    header: '原因',
    render: (r) => (
      <span className="text-ink-muted max-w-48 truncate block">
        {r.reason ?? '—'}
      </span>
    ),
  },
  {
    key: 'created_at',
    header: '时间',
    render: (r) => formatUnixSeconds(r.created_at),
  },
];

export default function TransactionListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const txType = searchParams.get('type') || '';
  const userId = searchParams.get('user_id') || '';
  const orderId = searchParams.get('order_id') || '';
  const page = Number(searchParams.get('page') || '1');
  const [uid, setUid] = useState(userId);
  const [oid, setOid] = useState(orderId);

  const filters: Record<string, string | number | undefined> = {
    type: txType || undefined,
    user_id: userId ? Number(userId) : undefined,
    order_id: orderId ? Number(orderId) : undefined,
    page,
    page_size: 20,
  };

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: queryKeys.transactions(filters),
    queryFn: () => listTransactions(filters).then((r) => r.data),
  });

  const updateParams = (updates: Record<string, string>) => {
    const p = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([k, v]) => {
      if (v) p.set(k, v);
      else p.delete(k);
    });
    if (!updates.page) p.set('page', '1');
    setSearchParams(p);
  };

  return (
    <div>
      <PageHeader
        title="钱包流水"
        description="查看所有模拟钱包交易记录。只读，不可编辑或删除。"
      />

      <div className="bg-cau-gold-wash border border-cau-gold rounded-sm px-4 py-2.5 mb-4 text-[13px] text-cau-gold leading-relaxed">
        ⚠ 流水记录为模拟数据，仅供课程演示。
      </div>

      {/* Filters */}
      <div className="mb-4">
        <div className="flex gap-1 mb-3">
          {TX_TYPES.map((opt) => (
            <button
              key={opt.value}
              onClick={() => updateParams({ type: opt.value })}
              className={`px-3.5 py-1 border rounded-sm text-[13px] cursor-pointer ${
                txType === opt.value
                  ? 'bg-cau-green text-white border-cau-green'
                  : 'bg-transparent text-ink-secondary border-border-hairline hover:border-cau-green hover:text-cau-green'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <div className="flex gap-2 items-center">
          <input
            className="h-9 px-3 border border-border-hairline rounded-sm text-[13px] bg-paper-bright w-36 focus:outline-none focus:border-cau-green"
            placeholder="用户 ID"
            value={uid}
            onChange={(e) => setUid(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && updateParams({ user_id: uid })}
          />
          <input
            className="h-9 px-3 border border-border-hairline rounded-sm text-[13px] bg-paper-bright w-36 focus:outline-none focus:border-cau-green"
            placeholder="订单 ID"
            value={oid}
            onChange={(e) => setOid(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && updateParams({ order_id: oid })}
          />
          <button
            className="px-4 h-9 bg-cau-green text-white rounded-sm text-[13px] cursor-pointer"
            onClick={() => updateParams({ user_id: uid, order_id: oid })}
          >
            筛选
          </button>
        </div>
      </div>

      <DataTable
        columns={COLUMNS}
        data={data?.list}
        loading={isLoading}
        error={error ? '加载失败' : null}
        onRetry={() => refetch()}
        pagination={
          data
            ? {
                page,
                pageSize: 20,
                total: data.pagination.total,
                onPageChange: (p) => updateParams({ page: String(p) }),
              }
            : undefined
        }
      />
    </div>
  );
}
