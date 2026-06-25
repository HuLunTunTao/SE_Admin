import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PageHeader } from '@/components/layout/PageHeader';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { useToast } from '@/components/feedback/useToast';
import { listImages, softDeleteImage, restoreImage } from '@/api/admin-api';
import { queryKeys } from '@/api/query-keys';
import { formatUnixSeconds } from '@/utils/format';
import type { ApiError } from '@/api/types';

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

export default function ImageDetailPage() {
  const { imageId } = useParams<{ imageId: string }>();
  const id = Number(imageId);
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [deleteOpen, setDeleteOpen] = useState(false);

  // 后端未提供单图详情端点(见 03-接口文档:ImageDetailPage → images 列表)。
  // 从列表中按 ID 检索目标图片。
  const filters = { page: 1, page_size: 1000 };
  const { data, isLoading, isError } = useQuery({
    queryKey: queryKeys.adminImages({ ...filters, detail: id }),
    queryFn: () => listImages(filters).then((r) => r.data),
  });

  const image = data?.list.find((img) => img.image_id === id);

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['admin', 'images'] });

  const deleteMutation = useMutation({
    mutationFn: (reason: string) => softDeleteImage(id, reason),
    onSuccess: () => { invalidate(); setDeleteOpen(false); showToast('图片已软删除', 'success'); },
    onError: (err: ApiError) => showToast(err.message === 'conflict' ? '图片仍被引用或已删除，无法软删除' : err.detail || '软删除失败', 'warning'),
  });

  const restoreMutation = useMutation({
    mutationFn: () => restoreImage(id),
    onSuccess: () => { invalidate(); showToast('图片已恢复', 'success'); },
    onError: (err: ApiError) => showToast(err.detail || '恢复失败', 'warning'),
  });

  return (
    <div>
      <PageHeader
        title={`图片详情 — #${imageId}`}
        description="查看和管理上传图片"
        actions={<Link to="/evidence/images" className="px-3 py-1 border border-cau-green rounded-sm text-[13px] text-cau-green no-underline hover:bg-cau-green-wash">← 返回列表</Link>}
      />

      {isLoading && <div className="p-10 text-center text-ink-muted">加载中…</div>}
      {isError && <div className="p-10 text-center text-ink-muted">加载失败，请重试</div>}
      {!isLoading && !isError && !image && (
        <div className="bg-paper-surface border border-border-hairline rounded-sm p-8 text-center text-ink-muted text-[13px]">
          未找到图片 #{imageId}（仅检索最近 1000 张）。请从图片列表进入。
        </div>
      )}

      {image && (
        <div className="grid grid-cols-[1fr_1fr] gap-6 max-lg:grid-cols-1">
          {/* Left: file info */}
          <div>
            <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
              <h3 className="font-serif text-[15px] text-ink-primary mb-3">文件信息</h3>
              <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-[13px]">
                <div><span className="text-ink-muted">文件名：</span>{image.filename}</div>
                <div><span className="text-ink-muted">MIME 类型：</span>{image.mime_type}</div>
                <div><span className="text-ink-muted">大小：</span>{formatSize(image.size)}</div>
                <div>
                  <span className="text-ink-muted">状态：</span>
                  {image.status === 'deleted' ? <span className="text-ink-muted">已删除</span> : <span className="text-cau-green">正常</span>}
                </div>
              </div>
              <p className="text-[12px] text-ink-muted mt-3">管理端接口不返回图片 URL / 尺寸 / ETag，故此处不展示预览与对象存储元数据。</p>
            </div>
          </div>

          {/* Right: upload info & actions */}
          <div className="space-y-4">
            <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
              <h3 className="font-serif text-[15px] text-ink-primary mb-3">上传信息</h3>
              <div className="text-[13px] space-y-2">
                <div><span className="text-ink-muted">上传者 ID：</span><Link to={`/users/${image.uploader_id}`} className="text-cau-green">#{image.uploader_id}</Link></div>
                <div><span className="text-ink-muted">上传时间：</span>{formatUnixSeconds(image.created_at)}</div>
                <div><span className="text-ink-muted">引用次数：</span>{image.ref_count}</div>
              </div>
            </div>

            <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
              <h3 className="font-serif text-[15px] text-ink-primary mb-3">治理操作</h3>
              <div className="flex flex-col gap-2 items-start">
                {image.status === 'deleted' ? (
                  <button
                    className="px-4 py-1.5 border border-cau-green text-cau-green rounded text-sm hover:bg-cau-green-wash disabled:opacity-50"
                    disabled={restoreMutation.isPending}
                    onClick={() => restoreMutation.mutate()}
                  >
                    恢复图片
                  </button>
                ) : (
                  <button
                    className="px-4 py-1.5 border border-danger text-danger rounded text-sm hover:bg-danger hover:text-white disabled:opacity-50"
                    disabled={image.ref_count > 0}
                    title={image.ref_count > 0 ? '仍被引用，无法软删除' : '软删除'}
                    onClick={() => setDeleteOpen(true)}
                  >
                    软删除
                  </button>
                )}
              </div>
              <p className="text-[12px] text-ink-muted mt-3">不允许管理员任意替换图片文件。软删除前需检查引用关系，仍被引用的图片不可删除。</p>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleteOpen}
        title="软删除图片"
        message={`确认软删除图片 #${imageId}？图片将被标记删除，可随后恢复。`}
        confirmLabel="软删除"
        danger
        requireReason
        reasonLabel="删除原因（必填）"
        onConfirm={(reason) => { if (reason) deleteMutation.mutate(reason); }}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  );
}
