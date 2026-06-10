import { useParams } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { NotConnectedPanel, NotConnectedAction } from '@/components/feedback/NotConnected';
import { useToast } from '@/components/feedback/useToast';

export default function ImageDetailPage() {
  const { imageId } = useParams<{ imageId: string }>();
  const { showToast } = useToast();

  return (
    <div>
      <PageHeader title={`图片详情 — #${imageId}`} description="查看和管理上传图片" />

      <div className="grid grid-cols-[1fr_1fr] gap-6 max-lg:grid-cols-1">
        {/* Left: Image preview */}
        <div>
          <div className="bg-paper-bg border border-border-hairline rounded-sm h-[300px] flex items-center justify-center mb-4">
            <span className="text-ink-muted text-[13px]">图片预览（未接入）</span>
          </div>
          <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
            <h3 className="font-serif text-[15px] text-ink-primary mb-3">文件信息</h3>
            <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-[13px]">
              <div><span className="text-ink-muted">文件名:</span> —</div>
              <div><span className="text-ink-muted">MIME 类型:</span> —</div>
              <div><span className="text-ink-muted">大小:</span> —</div>
              <div><span className="text-ink-muted">尺寸:</span> —</div>
              <div><span className="text-ink-muted">ETag:</span> —</div>
              <div><span className="text-ink-muted">状态:</span> —</div>
            </div>
          </div>
        </div>

        {/* Right: Info and actions */}
        <div className="space-y-4">
          <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
            <h3 className="font-serif text-[15px] text-ink-primary mb-3">上传信息</h3>
            <div className="text-[13px] space-y-2">
              <div><span className="text-ink-muted">上传者 ID:</span> —</div>
              <div><span className="text-ink-muted">上传时间:</span> —</div>
              <div><span className="text-ink-muted">引用次数:</span> —</div>
            </div>
          </div>

          <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
            <h3 className="font-serif text-[15px] text-ink-primary mb-3">Storage 信息</h3>
            <div className="text-[13px]">
              <span className="text-ink-muted block mb-1">Storage Key</span>
              <div className="bg-paper-bg border border-border-hairline rounded-sm px-3 py-2 text-ink-muted font-mono text-[12px] break-all">—</div>
            </div>
          </div>

          <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
            <h3 className="font-serif text-[15px] text-ink-primary mb-3">治理操作</h3>
            <div className="flex flex-col gap-2">
              <div onClick={() => showToast('当前功能未接入', 'warning')}>
                <NotConnectedAction label="标记违规" />
              </div>
              <div onClick={() => showToast('当前功能未接入', 'warning')}>
                <NotConnectedAction label="软删除" />
              </div>
              <div onClick={() => showToast('当前功能未接入', 'warning')}>
                <NotConnectedAction label="恢复" />
              </div>
              <div onClick={() => showToast('当前功能未接入', 'warning')}>
                <NotConnectedAction label="清理孤儿图片" />
              </div>
            </div>
            <p className="text-[12px] text-ink-muted mt-3">不允许管理员任意替换图片文件。软删除前需检查引用关系。</p>
          </div>
        </div>
      </div>

      <div className="mt-4">
        <NotConnectedPanel title="图片详情接口未接入" missingApis={['GET /admin/images/:id', 'POST /admin/images/:id/soft_delete']}>
          <p>未来支持：查看图片详情、违规标记、软删除、恢复。图片使用软删除和对象存储清理。</p>
        </NotConnectedPanel>
      </div>
    </div>
  );
}
