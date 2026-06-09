import { useState } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getReport, handleReport } from '@/api/admin-api';
import { queryKeys } from '@/api/query-keys';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatusBadge } from '@/components/data-display/StatusBadge';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { useToast } from '@/components/feedback/useToast';
import { formatUnixSeconds } from '@/utils/format';
import type { ApiError } from '@/api/types';

export default function ReportDetailPage() {
  const { reportId } = useParams<{ reportId: string }>();
  const queryClient = useQueryClient(); const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  const [dialog, setDialog] = useState<{ type: 'accept' | 'reject' } | null>(null);
  const [processed, setProcessed] = useState(false);

  const { data: report, isLoading } = useQuery({ queryKey: queryKeys.report(reportId!), queryFn: () => getReport(reportId!).then(r => r.data), enabled: !!reportId });
  const handleMutation = useMutation({
    mutationFn: ({ action, note }: { action: 'accept' | 'reject'; note?: string }) => handleReport(reportId!, action, note),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: queryKeys.report(reportId!) }); showToast('处理成功', 'success'); setDialog(null); setProcessed(true); },
    onError: (err: ApiError) => showToast(err.detail || '操作失败', 'error'),
  });

  if (isLoading) return <div className="p-10 text-ink-muted">加载中…</div>;
  if (!report) return <div className="p-10 text-ink-muted">举报不存在</div>;

  return (
    <div>
      <PageHeader title={`举报 #${report.report_id}`} />
      <div className="grid grid-cols-[2fr_1fr] gap-6 max-lg:grid-cols-1">
        <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
          <StatusBadge status={report.status} />
          <div className="mt-3 text-sm">
            <div>举报人: <Link to={`/users/${report.reporter_id}`} className="text-cau-green">{report.reporter_nickname}</Link></div>
            <div>商品: <Link to={`/items/${report.item_id}`} className="text-cau-green">{report.item_name}</Link></div>
            <div className="mt-3"><strong>举报原因:</strong> {report.reason}</div>
          </div>
        </div>
        <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
          <h3 className="text-[15px] mb-3">处理操作</h3>
          {report.status === 'pending' ? <div className="flex flex-col gap-2"><button onClick={() => setDialog({ type: 'accept' })} className="h-9 bg-cau-green text-white rounded-sm text-sm cursor-pointer">采纳</button><button onClick={() => setDialog({ type: 'reject' })} className="h-9 border border-danger bg-transparent text-danger rounded-sm text-sm cursor-pointer">驳回</button></div> : <p className="text-sm text-ink-muted">已处理</p>}
          {report.handled_by_admin_id && <div className="mt-4 text-[13px] text-ink-muted"><div>处理人: #{report.handled_by_admin_id}</div>{report.admin_note && <div>备注: {report.admin_note}</div>}<div>时间: {report.handled_at ? formatUnixSeconds(report.handled_at) : '—'}</div></div>}
        </div>
      </div>

      {processed && (
        <div className="bg-cau-green-wash border border-cau-green rounded-sm p-4 text-center mt-6">
          <p className="text-sm text-cau-green font-medium mb-2">✓ 处理完成</p>
          <Link to={searchParams.get('from') || '/cases'} className="inline-block px-4 py-1.5 bg-cau-green text-white rounded-sm text-sm no-underline hover:opacity-90">← 返回案件队列</Link>
        </div>
      )}

      <ConfirmDialog open={dialog?.type === 'accept'} title="采纳举报" message="确认采纳？后端可能联动下架商品。" confirmLabel="采纳" onConfirm={() => handleMutation.mutate({ action: 'accept' })} onCancel={() => setDialog(null)} />
      <ConfirmDialog open={dialog?.type === 'reject'} title="驳回举报" message="确认驳回？" confirmLabel="驳回" danger onConfirm={() => handleMutation.mutate({ action: 'reject' })} onCancel={() => setDialog(null)} />
    </div>
  );
}
