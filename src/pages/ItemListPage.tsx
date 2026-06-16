import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useSearchParams, Link } from 'react-router-dom';
import { listItems, reindexAllText, backfillMissingEmbeddings, reindexAllPreference, backfillMissingPreferenceEmbeddings, reindexAllImage, backfillMissingImageEmbeddings } from '@/api/admin-api';
import { queryKeys } from '@/api/query-keys';
import { DataTable } from '@/components/data-display/DataTable';
import { StatusBadge } from '@/components/data-display/StatusBadge';
import { PageHeader } from '@/components/layout/PageHeader';
import { useToast } from '@/components/feedback/useToast';
import { formatUnixSeconds, formatPrice } from '@/utils/format';
import type { ItemListItem } from '@/api/types';
import type { Column } from '@/components/data-display/DataTable';

const STATUS_OPTIONS = [
  { value: 'pending_review', label: '待审核' }, { value: 'on_sale', label: '在售' },
  { value: 'reserved', label: '已锁定' }, { value: 'trading', label: '交易中' },
  { value: 'sold', label: '已售' }, { value: 'off_shelf', label: '已下架' },
  { value: 'rejected', label: '已拒绝' }, { value: '', label: '全部' },
];

export default function ItemListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const statusParam = searchParams.get('status');
  const status = statusParam === null ? 'pending_review' : statusParam;
  const keyword = searchParams.get('keyword') || '';
  const page = Number(searchParams.get('page') || '1');
  const [kw, setKw] = useState(keyword);
  const { showToast } = useToast();

  const bulkReindexMutation = useMutation({
    mutationFn: () => reindexAllText(status || undefined),
    onSuccess: (res) => showToast(`已入队 ${res.data.enqueued} 件商品的文字向量生成任务`, 'success'),
    onError: () => showToast('批量入队失败', 'error'),
  });

  const backfillMutation = useMutation({
    mutationFn: () => backfillMissingEmbeddings(),
    onSuccess: (res) => showToast(`已入队 ${res.data.enqueued} 个缺失文字向量的商品`, 'success'),
    onError: () => showToast('补全失败', 'error'),
  });

  const bulkReindexPreferenceMutation = useMutation({
    mutationFn: () => reindexAllPreference(status || undefined),
    onSuccess: (res) => showToast(`已入队 ${res.data.enqueued} 件商品的偏好向量生成任务`, 'success'),
    onError: () => showToast('批量入队失败', 'error'),
  });

  const backfillPreferenceMutation = useMutation({
    mutationFn: () => backfillMissingPreferenceEmbeddings(),
    onSuccess: (res) => showToast(`已入队 ${res.data.enqueued} 个缺失偏好向量的商品`, 'success'),
    onError: () => showToast('补全失败', 'error'),
  });

  const bulkReindexImageMutation = useMutation({
    mutationFn: () => reindexAllImage(status || undefined),
    onSuccess: (res) => showToast(`已入队 ${res.data.enqueued} 件商品的图片向量生成任务`, 'success'),
    onError: () => showToast('批量入队失败', 'error'),
  });

  const backfillImageMutation = useMutation({
    mutationFn: () => backfillMissingImageEmbeddings(),
    onSuccess: (res) => showToast(`已入队 ${res.data.enqueued} 个缺失图片向量的商品`, 'success'),
    onError: () => showToast('补全失败', 'error'),
  });

  const statusLabel = status === '' ? '全部' : (STATUS_OPTIONS.find(o => o.value === status)?.label ?? status);

  const from = `/items?${searchParams.toString()}`;
  const columns: Column<ItemListItem>[] = [
    { key: 'name', header: '商品', render: (r) => <Link to={`/items/${r.item_id}?from=${encodeURIComponent(from)}`} className="text-cau-green">{r.name}</Link> },
    { key: 'price', header: '价格', render: (r) => formatPrice(r.price) },
    { key: 'status', header: '状态', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'seller', header: '卖家', render: (r) => <span className="text-ink-muted">卖家 #{r.item_id}</span> },
    { key: 'created', header: '创建时间', render: (r) => formatUnixSeconds(r.created_at) },
  ];

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: queryKeys.items({ status, keyword, page, page_size: 20 }),
    queryFn: () => listItems({ status: status || undefined, keyword: keyword || undefined, page, page_size: 20 }).then(r => r.data),
  });

  const updateParams = (updates: Record<string, string>) => {
    const p = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([k, v]) => { p.set(k, v); });
    if (!updates.page) p.set('page', '1');
    setSearchParams(p);
  };

  return (
    <div>
      <PageHeader title="商品管理" description="审核、下架、恢复商品" />
      <div className="mb-4">
        <div className="flex flex-wrap gap-1 mb-3">
          {STATUS_OPTIONS.map(opt => (
            <button key={opt.value} onClick={() => updateParams({ status: opt.value })}
              className={`px-3.5 py-1 border rounded-sm text-[13px] cursor-pointer transition-colors ${status === opt.value ? 'bg-cau-green text-white border-cau-green' : 'bg-transparent text-ink-secondary border-border-hairline hover:border-cau-green hover:text-cau-green'}`}>
              {opt.label}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <input className="h-9 px-3 border border-border-hairline rounded-sm text-sm bg-paper-bright flex-1 max-w-80 focus:outline-none focus:border-cau-green" placeholder="搜索商品名称…" value={kw} onChange={e => setKw(e.target.value)} onKeyDown={e => e.key === 'Enter' && updateParams({ keyword: kw })} />
          <button className="px-4 h-9 bg-cau-green text-white rounded-sm text-[13px] cursor-pointer" onClick={() => updateParams({ keyword: kw })}>搜索</button>
        </div>

        {/* ── 向量管理 ── */}
        <div className="mt-4 p-4 border border-border-hairline rounded-sm bg-paper-surface">
          <h3 className="text-sm text-ink-primary mb-3">向量管理（当前筛选：{statusLabel}）</h3>
          <div className="grid grid-cols-[repeat(2,auto)] gap-x-3 gap-y-2">
            {/* 文本向量 */}
            <span className="text-[12px] text-ink-muted self-center font-medium uppercase tracking-wider whitespace-nowrap">文本向量</span>
            <div className="flex gap-2">
              <button className="px-3 h-8 border border-border-hairline rounded-sm text-[12px] text-ink-secondary cursor-pointer hover:bg-paper-bg disabled:opacity-40" disabled={bulkReindexMutation.isPending}
                onClick={() => { if (confirm(`确认为「${statusLabel}」商品一键重新生成文本向量？`)) bulkReindexMutation.mutate(); }}>
                {bulkReindexMutation.isPending ? '提交中…' : '一键重新生成商品文本向量'}
              </button>
              <button className="px-3 h-8 border border-border-hairline rounded-sm text-[12px] text-ink-secondary cursor-pointer hover:bg-paper-bg disabled:opacity-40" disabled={backfillMutation.isPending}
                onClick={() => { if (confirm('确定要为所有缺失文本向量的在售商品补全？')) backfillMutation.mutate(); }}>
                {backfillMutation.isPending ? '入队中…' : '一键重补齐缺失商品文本向量'}
              </button>
            </div>

            {/* 偏好向量 */}
            <span className="text-[12px] text-ink-muted self-center font-medium uppercase tracking-wider whitespace-nowrap">偏好向量</span>
            <div className="flex gap-2">
              <button className="px-3 h-8 border border-border-hairline rounded-sm text-[12px] text-ink-secondary cursor-pointer hover:bg-paper-bg disabled:opacity-40" disabled={bulkReindexPreferenceMutation.isPending}
                onClick={() => { if (confirm(`确认为「${statusLabel}」商品一键重新生成偏好向量？`)) bulkReindexPreferenceMutation.mutate(); }}>
                {bulkReindexPreferenceMutation.isPending ? '提交中…' : '一键重新生成商品偏好向量'}
              </button>
              <button className="px-3 h-8 border border-border-hairline rounded-sm text-[12px] text-ink-secondary cursor-pointer hover:bg-paper-bg disabled:opacity-40" disabled={backfillPreferenceMutation.isPending}
                onClick={() => { if (confirm('确定要为所有缺失偏好向量的在售商品补全？')) backfillPreferenceMutation.mutate(); }}>
                {backfillPreferenceMutation.isPending ? '入队中…' : '一键重补齐缺失商品偏好向量'}
              </button>
            </div>

            {/* 图片向量 */}
            <span className="text-[12px] text-ink-muted self-center font-medium uppercase tracking-wider whitespace-nowrap">图片向量</span>
            <div className="flex gap-2">
              <button className="px-3 h-8 border border-border-hairline rounded-sm text-[12px] text-ink-secondary cursor-pointer hover:bg-paper-bg disabled:opacity-40" disabled={bulkReindexImageMutation.isPending}
                onClick={() => { if (confirm(`确认为「${statusLabel}」商品一键重新生成图片向量？`)) bulkReindexImageMutation.mutate(); }}>
                {bulkReindexImageMutation.isPending ? '提交中…' : '一键重新生成商品图片向量'}
              </button>
              <button className="px-3 h-8 border border-border-hairline rounded-sm text-[12px] text-ink-secondary cursor-pointer hover:bg-paper-bg disabled:opacity-40" disabled={backfillImageMutation.isPending}
                onClick={() => { if (confirm('确定要为所有缺失图片向量的在售商品补全？')) backfillImageMutation.mutate(); }}>
                {backfillImageMutation.isPending ? '入队中…' : '一键重补齐缺失商品图片向量'}
              </button>
            </div>
          </div>
        </div>
      </div>
      <DataTable columns={columns} data={data?.list} loading={isLoading} error={error ? '加载失败' : null} onRetry={() => refetch()}
        pagination={data ? { page, pageSize: 20, total: data.pagination.total, onPageChange: p => updateParams({ page: String(p) }) } : undefined} />
    </div>
  );
}
