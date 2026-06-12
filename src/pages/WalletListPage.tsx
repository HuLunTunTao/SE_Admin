import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams, Link } from 'react-router-dom';
import { listWallets } from '@/api/admin-api';
import { queryKeys } from '@/api/query-keys';
import { DataTable } from '@/components/data-display/DataTable';
import { PageHeader } from '@/components/layout/PageHeader';
import { formatUnixSeconds } from '@/utils/format';
import type { WalletListItem } from '@/api/types';
import type { Column } from '@/components/data-display/DataTable';

const STATUS_OPTIONS = [
  { value: '', label: '全部' },
  { value: 'normal', label: '正常' },
  { value: 'frozen', label: '冻结' },
];

function fmtBalance(cents: string): string {
  return `¥${cents}`;
}

const COLUMNS: Column<WalletListItem>[] = [
  {
    key: 'user_id',
    header: '用户 ID',
    render: (r) => (
      <Link to={`/users/${r.user_id}`} className="text-cau-green">
        #{r.user_id}
      </Link>
    ),
  },
  { key: 'nickname', header: '昵称', render: (r) => r.nickname },
  {
    key: 'available_balance',
    header: '可用余额',
    className: 'text-right',
    render: (r) => (
      <span className="font-bold font-serif">{fmtBalance(r.available_balance)}</span>
    ),
  },
  {
    key: 'frozen_balance',
    header: '冻结余额',
    className: 'text-right',
    render: (r) => (
      <span className="text-ink-muted">{fmtBalance(r.frozen_balance)}</span>
    ),
  },
  {
    key: 'status',
    header: '状态',
    render: (r) => (
      <span
        className={
          r.status === 'normal'
            ? 'text-cau-green'
            : 'text-cau-red'
        }
      >
        {r.status === 'normal' ? '正常' : '冻结'}
      </span>
    ),
  },
  {
    key: 'updated_at',
    header: '更新时间',
    render: (r) => formatUnixSeconds(r.updated_at),
  },
  {
    key: 'action',
    header: '操作',
    render: (r) => (
      <Link
        to={`/finance/wallets/${r.user_id}`}
        className="text-cau-green"
      >
        详情
      </Link>
    ),
  },
];

export default function WalletListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const status = searchParams.get('status') || '';
  const keyword = searchParams.get('keyword') || '';
  const page = Number(searchParams.get('page') || '1');
  const [kw, setKw] = useState(keyword);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: queryKeys.wallets({ status, keyword, page, page_size: 20 }),
    queryFn: () =>
      listWallets({
        status: status || undefined,
        keyword: keyword || undefined,
        page,
        page_size: 20,
      }).then((r) => r.data),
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
        title="钱包管理"
        description="查看和管理模拟钱包"
      />

      <div className="bg-cau-gold-wash border border-cau-gold rounded-sm px-4 py-2.5 mb-4 text-[13px] text-cau-gold leading-relaxed">
        ⚠ 资金与托管为课程演示模拟系统，所有余额均不代表真实资金。
      </div>

      <div className="mb-4">
        <div className="flex gap-1 mb-3">
          {STATUS_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => updateParams({ status: opt.value })}
              className={`px-3.5 py-1 border rounded-sm text-[13px] cursor-pointer ${
                status === opt.value
                  ? 'bg-cau-green text-white border-cau-green'
                  : 'bg-transparent text-ink-secondary border-border-hairline hover:border-cau-green hover:text-cau-green'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            className="h-9 px-3 border border-border-hairline rounded-sm text-sm bg-paper-bright flex-1 max-w-80 focus:outline-none focus:border-cau-green"
            placeholder="搜索用户昵称…"
            value={kw}
            onChange={(e) => setKw(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && updateParams({ keyword: kw })}
          />
          <button
            className="px-4 h-9 bg-cau-green text-white rounded-sm text-[13px] cursor-pointer"
            onClick={() => updateParams({ keyword: kw })}
          >
            搜索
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
