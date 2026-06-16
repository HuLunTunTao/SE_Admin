import { useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getItem, reviewItem, offShelfItem, restoreItem, reindexItemText, reindexItemImage, reindexItemPreference } from '@/api/admin-api';
import { queryKeys } from '@/api/query-keys';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatusBadge } from '@/components/data-display/StatusBadge';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { useToast } from '@/components/feedback/useToast';
import { formatUnixSeconds, formatPrice, resolveMediaUrl } from '@/utils/format';
import type { ApiError } from '@/api/types';

export default function ItemDetailPage() {
  const { itemId } = useParams<{ itemId: string }>();
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [dialog, setDialog] = useState<{ type: string } | null>(null);
  const [processed, setProcessed] = useState(false);

  const { data: item, isLoading, error, refetch } = useQuery({
    queryKey: queryKeys.item(itemId!), queryFn: () => getItem(itemId!).then(r => r.data), enabled: !!itemId,
  });

  const reviewMutation = useMutation({
    mutationFn: ({ action, reason }: { action: 'approve' | 'reject'; reason?: string }) => reviewItem(itemId!, action, reason),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: queryKeys.item(itemId!) }); queryClient.invalidateQueries({ queryKey: queryKeys.items({}) }); showToast('操作成功', 'success'); setDialog(null); setProcessed(true); },
    onError: (err: ApiError) => showToast(err.detail || '操作失败', 'error'),
  });
  const offShelfMutation = useMutation({
    mutationFn: (reason?: string) => offShelfItem(itemId!, reason),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: queryKeys.item(itemId!) }); showToast('已下架', 'success'); setDialog(null); setProcessed(true); },
    onError: (err: ApiError) => showToast(err.detail || '操作失败', 'error'),
  });
  const restoreMutation = useMutation({
    mutationFn: () => restoreItem(itemId!),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: queryKeys.item(itemId!) }); showToast('已恢复', 'success'); setDialog(null); setProcessed(true); },
    onError: (err: ApiError) => showToast(err.detail || '操作失败', 'error'),
  });
  const reindexTextMutation = useMutation({
    mutationFn: () => reindexItemText(Number(itemId)),
    onSuccess: () => showToast('文字向量重新生成任务已提交', 'success'),
    onError: (err: ApiError) => showToast(err.detail || '操作失败', 'error'),
  });
  const reindexImageMutation = useMutation({
    mutationFn: () => reindexItemImage(Number(itemId)),
    onSuccess: () => showToast('图像向量重新生成任务已提交', 'success'),
    onError: (err: ApiError) => showToast(err.detail || '操作失败', 'error'),
  });
  const reindexPreferenceMutation = useMutation({
    mutationFn: () => reindexItemPreference(Number(itemId)),
    onSuccess: () => showToast('偏好向量重新生成任务已提交', 'success'),
    onError: (err: ApiError) => showToast(err.detail || '操作失败', 'error'),
  });

  if (isLoading) return <div className="p-10 text-ink-muted">加载中…</div>;
  if (error || !item) return <div className="p-10 text-ink-muted">加载失败</div>;

  const from = searchParams.get('from');

  return (
    <div>
      <PageHeader title={item.name} description={`ID: ${item.item_id}`}
        actions={<div className="flex gap-2">{from && <Link to={from} className="px-3 py-1 border border-border-hairline rounded-sm text-[13px] text-ink-secondary no-underline">← 返回列表</Link>}<button className="px-3 py-1 border border-border-hairline rounded-sm text-[13px] text-ink-secondary cursor-pointer" onClick={() => refetch()}>刷新</button></div>} />

      <div className="grid grid-cols-[2fr_1fr] gap-6 max-lg:grid-cols-1">
        <div>
          {item.images?.length > 0 && (
            <div className="flex gap-2 flex-wrap mb-4">
              {item.images.map((img, i) => <img key={img} src={resolveMediaUrl(img)} alt={`${item.name} ${i + 1}`} className="w-[200px] h-[200px] object-cover rounded-sm border border-border-hairline bg-paper-bg" />)}
            </div>
          )}
          <div className="mb-4">
            <h3 className="text-[15px] text-ink-primary mb-2">商品描述</h3>
            <p className="text-sm text-ink-secondary leading-relaxed whitespace-pre-wrap">{item.description || '无描述'}</p>
          </div>
          <div className="flex gap-6 text-[13px] text-ink-muted">
            <span>分类: {item.category || '未分类'}</span><span>成色: {item.condition || '未填写'}</span>
          </div>
        </div>

        <div className="bg-paper-surface border border-border-hairline rounded-sm p-5 flex flex-col gap-4">
          <div className="flex flex-col gap-1"><StatusBadge status={item.status} /><div className="font-serif text-2xl font-bold mt-1">{formatPrice(item.price)}</div></div>
          <div className="flex flex-col gap-1"><span className="text-xs text-ink-muted uppercase tracking-wider">卖家</span><Link to={`/users/${item.seller_id}`} className="text-cau-green text-sm">{`卖家 #${item.seller_id}`}</Link></div>
          <div className="flex flex-col gap-1"><span className="text-xs text-ink-muted uppercase tracking-wider">创建时间</span><span className="text-sm">{formatUnixSeconds(item.created_at)}</span></div>
          {item.reviewed_by_admin_id && <div className="flex flex-col gap-1"><span className="text-xs text-ink-muted uppercase tracking-wider">审核管理员</span><span className="text-sm">#{item.reviewed_by_admin_id}</span></div>}

          <div className="flex flex-col gap-2 pt-3 border-t border-border-hairline">
            {item.status === 'pending_review' && (<>
              <button className="h-9 bg-cau-green text-white rounded-sm text-sm cursor-pointer" onClick={() => setDialog({ type: 'approve' })}>审核通过</button>
              <button className="h-9 border border-danger bg-transparent text-danger rounded-sm text-sm cursor-pointer" onClick={() => setDialog({ type: 'reject' })}>拒绝</button>
            </>)}
            {(item.status === 'on_sale' || item.status === 'trading') && <button className="h-9 border border-danger bg-transparent text-danger rounded-sm text-sm cursor-pointer" onClick={() => setDialog({ type: 'off_shelf' })}>下架</button>}
            {item.status === 'off_shelf' && <button className="h-9 border border-cau-green bg-transparent text-cau-green rounded-sm text-sm cursor-pointer" onClick={() => setDialog({ type: 'restore' })}>恢复上架</button>}
          </div>
          <div className="flex flex-col gap-2 pt-3 border-t border-border-hairline">
            <button className="h-8 border border-cau-gold bg-cau-gold-wash text-cau-gold rounded-sm text-[13px] cursor-pointer" onClick={() => showToast('当前功能未接入', 'warning')}>编辑商品</button>
            <button className="h-8 border border-cau-gold bg-cau-gold-wash text-cau-gold rounded-sm text-[13px] cursor-pointer" onClick={() => showToast('当前功能未接入', 'warning')}>归档商品</button>
            <button
              className="h-8 border border-border-hairline bg-paper-bright text-ink-secondary rounded-sm text-[13px] cursor-pointer"
              disabled={reindexTextMutation.isPending}
              onClick={() => reindexTextMutation.mutate()}
            >
              {reindexTextMutation.isPending ? '提交中…' : '重新生成文字向量'}
            </button>
            <button
              className="h-8 border border-border-hairline bg-paper-bright text-ink-secondary rounded-sm text-[13px] cursor-pointer"
              disabled={reindexImageMutation.isPending}
              onClick={() => reindexImageMutation.mutate()}
            >
              {reindexImageMutation.isPending ? '提交中…' : '重新生成图像向量'}
            </button>
            <button
              className="h-8 border border-border-hairline bg-paper-bright text-ink-secondary rounded-sm text-[13px] cursor-pointer"
              disabled={reindexPreferenceMutation.isPending}
              onClick={() => reindexPreferenceMutation.mutate()}
            >
              {reindexPreferenceMutation.isPending ? '提交中…' : '重新生成偏好向量'}
            </button>
          </div>

          {processed && from && (
            <div className="bg-cau-green-wash border border-cau-green rounded-sm p-4 text-center">
              <p className="text-sm text-cau-green font-medium mb-2">✓ 处理完成</p>
              <Link to={from} className="inline-block px-4 py-1.5 bg-cau-green text-white rounded-sm text-sm no-underline hover:opacity-90">← 返回队列</Link>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog open={dialog?.type === 'approve'} title="审核通过" message={`确认通过商品「${item.name}」？`} confirmLabel="通过" onConfirm={() => reviewMutation.mutate({ action: 'approve' })} onCancel={() => setDialog(null)} />
      <ConfirmDialog open={dialog?.type === 'reject'} title="拒绝商品" message={`确认拒绝商品「${item.name}」？`} confirmLabel="拒绝" danger requireReason reasonLabel="拒绝原因" onConfirm={(r) => reviewMutation.mutate({ action: 'reject', reason: r })} onCancel={() => setDialog(null)} />
      <ConfirmDialog open={dialog?.type === 'off_shelf'} title="下架商品" message={`确认下架「${item.name}」？`} confirmLabel="下架" danger requireReason reasonLabel="下架原因" onConfirm={(r) => offShelfMutation.mutate(r)} onCancel={() => setDialog(null)} />
      <ConfirmDialog open={dialog?.type === 'restore'} title="恢复上架" message={`确认恢复「${item.name}」到在售状态？`} confirmLabel="恢复" onConfirm={() => restoreMutation.mutate()} onCancel={() => setDialog(null)} />
    </div>
  );
}
