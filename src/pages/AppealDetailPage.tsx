import { useState } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getAppeal, handleAppeal } from '@/api/admin-api';
import { queryKeys } from '@/api/query-keys';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatusBadge } from '@/components/data-display/StatusBadge';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { useToast } from '@/components/feedback/useToast';
import { formatUnixSeconds, resolveMediaUrl } from '@/utils/format';
import type { ApiError } from '@/api/types';

export default function AppealDetailPage() {
  const { appealId } = useParams<{ appealId: string }>();
  const queryClient = useQueryClient(); const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  const [dialog, setDialog] = useState<{ type: 'approve' | 'reject' } | null>(null);
  const [processed, setProcessed] = useState(false);

  const { data: appeal, isLoading } = useQuery({ queryKey: queryKeys.appeal(appealId!), queryFn: () => getAppeal(appealId!).then(r => r.data), enabled: !!appealId });
  const handleMutation = useMutation({
    mutationFn: ({ action, admin_note }: { action: 'approve' | 'reject'; admin_note?: string }) => handleAppeal(appealId!, action, admin_note),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: queryKeys.appeal(appealId!) }); showToast('处理成功', 'success'); setDialog(null); setProcessed(true); },
    onError: (err: ApiError) => showToast(err.detail || '操作失败', 'error'),
  });

  if (isLoading) return <div className="p-10 text-ink-muted">加载中…</div>;
  if (!appeal) return <div className="p-10 text-ink-muted">申诉不存在</div>;

  return (
    <div>
      <PageHeader title={`申诉 #${appeal.appeal_id}`} />
      <div className="grid grid-cols-[2fr_1fr] gap-6 max-lg:grid-cols-1">
        <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
          <StatusBadge status={appeal.status} />
          <h3 className="text-[15px] mt-3 mb-2">申诉内容</h3>
          <p className="text-sm text-ink-secondary leading-relaxed">{appeal.description}</p>
          {appeal.evidence_images?.length > 0 && <div className="flex gap-2 flex-wrap mt-4">{appeal.evidence_images.map((img, i) => <img key={img} src={resolveMediaUrl(img)} alt={`证据 ${i + 1}`} className="w-40 h-40 object-cover rounded-sm border border-border-hairline" />)}</div>}
          <div className="text-[13px] text-ink-muted mt-4">
            <div>用户: <Link to={`/users/${appeal.user_id}`} className="text-cau-green">{appeal.user_nickname}</Link></div>
            <div>邮箱: {appeal.email}</div>
          </div>
        </div>
        <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
          <h3 className="text-[15px] mb-3">处理操作</h3>
          {appeal.status === 'pending' ? (
            <div className="flex flex-col gap-2">
              <button onClick={() => setDialog({ type: 'approve' })} className="h-9 bg-cau-green text-white rounded-sm text-sm cursor-pointer">通过</button>
              <button onClick={() => setDialog({ type: 'reject' })} className="h-9 border border-danger bg-transparent text-danger rounded-sm text-sm cursor-pointer">驳回</button>
            </div>
          ) : <p className="text-sm text-ink-muted">已处理</p>}
          {appeal.handled_by_admin_id && <div className="mt-4 text-[13px] text-ink-muted"><div>处理人: #{appeal.handled_by_admin_id}</div>{appeal.admin_note && <div>备注: {appeal.admin_note}</div>}<div>时间: {appeal.handled_at ? formatUnixSeconds(appeal.handled_at) : '—'}</div></div>}
        </div>
      </div>

      {processed && (
        <div className="bg-cau-green-wash border border-cau-green rounded-sm p-4 text-center mt-6">
          <p className="text-sm text-cau-green font-medium mb-2">✓ 处理完成</p>
          <Link to={searchParams.get('from') || '/cases'} className="inline-block px-4 py-1.5 bg-cau-green text-white rounded-sm text-sm no-underline hover:opacity-90">← 返回案件队列</Link>
        </div>
      )}

      <ConfirmDialog open={dialog?.type === 'approve'} title="通过申诉" message="通过后将绑定邮箱给该用户，确认？" confirmLabel="通过" onConfirm={() => handleMutation.mutate({ action: 'approve' })} onCancel={() => setDialog(null)} />
      <ConfirmDialog open={dialog?.type === 'reject'} title="驳回申诉" message="确认驳回？" confirmLabel="驳回" danger requireReason reasonLabel="驳回备注" onConfirm={n => handleMutation.mutate({ action: 'reject', admin_note: n })} onCancel={() => setDialog(null)} />
    </div>
  );
}
