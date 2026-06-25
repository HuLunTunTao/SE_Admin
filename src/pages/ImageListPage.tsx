import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PageHeader } from '@/components/layout/PageHeader';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { useToast } from '@/components/feedback/useToast';
import { listImages, softDeleteImage, restoreImage } from '@/api/admin-api';
import { queryKeys } from '@/api/query-keys';
import { formatUnixSeconds } from '@/utils/format';
import type { ApiError, ImageListItem } from '@/api/types';

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

export default function ImageListPage() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [uploaderInput, setUploaderInput] = useState('');
  const [uploaderId, setUploaderId] = useState('');
  const [mimeType, setMimeType] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 20;

  const [deleteTarget, setDeleteTarget] = useState<ImageListItem | null>(null);

  const filters = {
    uploader_id: uploaderId ? Number(uploaderId) : undefined,
    mime_type: mimeType || undefined,
    status: status || undefined,
    page,
    page_size: pageSize,
  };

  const { data, isLoading, isError } = useQuery({
    queryKey: queryKeys.adminImages(filters),
    queryFn: () => listImages(filters).then((r) => r.data),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['admin', 'images'] });

  const deleteMutation = useMutation({
    mutationFn: ({ id, reason }: { id: number; reason: string }) => softDeleteImage(id, reason),
    onSuccess: () => {
      invalidate();
      setDeleteTarget(null);
      showToast('图片已软删除', 'success');
    },
    onError: (err: ApiError) => {
      showToast(err.message === 'conflict' ? '图片仍被引用或已删除，无法软删除' : err.detail || '软删除失败', 'warning');
    },
  });

  const restoreMutation = useMutation({
    mutationFn: (id: number) => restoreImage(id),
    onSuccess: () => {
      invalidate();
      showToast('图片已恢复', 'success');
    },
    onError: (err: ApiError) => showToast(err.detail || '恢复失败', 'warning'),
  });

  const applyUploaderFilter = () => {
    setUploaderId(uploaderInput.trim());
    setPage(1);
  };

  const list = data?.list ?? [];
  const total = data?.pagination?.total ?? 0;
  const totalPages = data?.pagination?.total_pages ?? 1;

  return (
    <div>
      <PageHeader title="图片治理" description="管理商品图片和用户上传内容。软删除前需检查引用关系，仍被引用的图片不可删除。" />

      {/* Filters */}
      <div className="flex gap-2 mb-4 items-center flex-wrap">
        <input
          className="h-9 px-3 border border-border-hairline rounded-sm text-[13px] bg-paper-bright w-36"
          placeholder="上传者 ID"
          value={uploaderInput}
          onChange={(e) => setUploaderInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') applyUploaderFilter(); }}
        />
        <button onClick={applyUploaderFilter} className="h-9 px-3 border border-border-hairline rounded-sm text-[13px] hover:bg-paper-bg">筛选上传者</button>
        <select className="h-9 px-2 border border-border-hairline rounded-sm text-[13px] bg-paper-bright" value={mimeType} onChange={(e) => { setMimeType(e.target.value); setPage(1); }}>
          <option value="">全部类型</option>
          <option value="image/jpeg">image/jpeg</option>
          <option value="image/png">image/png</option>
          <option value="image/webp">image/webp</option>
          <option value="image/gif">image/gif</option>
        </select>
        <select className="h-9 px-2 border border-border-hairline rounded-sm text-[13px] bg-paper-bright" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">全部状态</option>
          <option value="normal">正常</option>
          <option value="deleted">已删除</option>
        </select>
        {(uploaderId || mimeType || status) && (
          <button
            onClick={() => { setUploaderInput(''); setUploaderId(''); setMimeType(''); setStatus(''); setPage(1); }}
            className="h-9 px-3 text-[13px] text-ink-muted hover:text-ink-primary"
          >
            清除筛选
          </button>
        )}
      </div>

      {/* Table */}
      <div className="bg-paper-surface border border-border-hairline rounded-sm overflow-hidden mb-4">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="text-ink-muted text-left bg-paper-bg">
              <th className="p-2.5 font-normal">图片 ID</th>
              <th className="p-2.5 font-normal">文件名</th>
              <th className="p-2.5 font-normal">MIME</th>
              <th className="p-2.5 font-normal text-right">大小</th>
              <th className="p-2.5 font-normal">上传者</th>
              <th className="p-2.5 font-normal">状态</th>
              <th className="p-2.5 font-normal text-right">引用</th>
              <th className="p-2.5 font-normal">时间</th>
              <th className="p-2.5 font-normal w-24">操作</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr className="border-t border-border-hairline"><td colSpan={9} className="p-8 text-center text-ink-muted">加载中…</td></tr>
            )}
            {isError && (
              <tr className="border-t border-border-hairline"><td colSpan={9} className="p-8 text-center text-ink-muted">加载失败，请重试</td></tr>
            )}
            {!isLoading && !isError && list.length === 0 && (
              <tr className="border-t border-border-hairline"><td colSpan={9} className="p-8 text-center text-ink-muted">暂无图片</td></tr>
            )}
            {!isLoading && !isError && list.map((img) => (
              <tr key={img.image_id} className="border-t border-border-hairline">
                <td className="p-2.5">
                  <Link to={`/evidence/images/${img.image_id}`} className="text-cau-green">#{img.image_id}</Link>
                </td>
                <td className="p-2.5 text-ink-secondary break-all max-w-[200px]">{img.filename}</td>
                <td className="p-2.5 text-ink-muted">{img.mime_type}</td>
                <td className="p-2.5 text-ink-muted text-right">{formatSize(img.size)}</td>
                <td className="p-2.5"><Link to={`/users/${img.uploader_id}`} className="text-cau-green">#{img.uploader_id}</Link></td>
                <td className="p-2.5">
                  {img.status === 'deleted'
                    ? <span className="text-ink-muted">已删除</span>
                    : <span className="text-cau-green">正常</span>}
                </td>
                <td className="p-2.5 text-right">{img.ref_count}</td>
                <td className="p-2.5 text-ink-muted">{formatUnixSeconds(img.created_at)}</td>
                <td className="p-2.5">
                  {img.status === 'deleted' ? (
                    <button
                      className="text-cau-green text-[12px] hover:underline disabled:opacity-50"
                      disabled={restoreMutation.isPending}
                      onClick={() => restoreMutation.mutate(img.image_id)}
                    >
                      恢复
                    </button>
                  ) : (
                    <button
                      className="text-danger text-[12px] hover:underline disabled:opacity-50"
                      disabled={img.ref_count > 0}
                      title={img.ref_count > 0 ? '仍被引用，无法软删除' : '软删除'}
                      onClick={() => setDeleteTarget(img)}
                    >
                      软删除
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {totalPages > 1 && (
          <div className="flex items-center justify-between p-3 text-[13px] text-ink-muted border-t border-border-hairline">
            <span>共 {total} 张</span>
            <div className="flex gap-1">
              <button disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="px-3 py-1 border border-border-hairline rounded-sm disabled:opacity-40">‹</button>
              <span className="px-3 py-1">{page} / {totalPages}</span>
              <button disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className="px-3 py-1 border border-border-hairline rounded-sm disabled:opacity-40">›</button>
            </div>
          </div>
        )}
      </div>

      <p className="text-[12px] text-ink-muted">不允许管理员替换图片文件。软删除采用标记删除，不物理删除对象存储，仍被引用的图片不可删除。</p>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="软删除图片"
        message={`确认软删除图片 #${deleteTarget?.image_id}（${deleteTarget?.filename ?? ''}）？图片将被标记删除，可随后恢复。`}
        confirmLabel="软删除"
        danger
        requireReason
        reasonLabel="删除原因（必填）"
        onConfirm={(reason) => {
          if (deleteTarget && reason) deleteMutation.mutate({ id: deleteTarget.image_id, reason });
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
