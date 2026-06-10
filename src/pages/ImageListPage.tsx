import { useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { NotConnectedPanel, NotConnectedAction } from '@/components/feedback/NotConnected';
import { useToast } from '@/components/feedback/useToast';

export default function ImageListPage() {
  const { showToast } = useToast();
  const [uploaderId, setUploaderId] = useState('');
  const [mimeType, setMimeType] = useState('');
  const [status, setStatus] = useState('');

  return (
    <div>
      <PageHeader title="图片治理" description="管理商品图片和用户上传内容。支持软删除和恢复。" />

      {/* Filters */}
      <div className="flex gap-2 mb-4 items-center flex-wrap">
        <input className="h-9 px-3 border border-border-hairline rounded-sm text-[13px] bg-paper-bright w-36" placeholder="上传者 ID" value={uploaderId} onChange={e => setUploaderId(e.target.value)} />
        <select className="h-9 px-2 border border-border-hairline rounded-sm text-[13px] bg-paper-bright" value={mimeType} onChange={e => setMimeType(e.target.value)}>
          <option value="">全部类型</option>
          <option value="image/jpeg">image/jpeg</option>
          <option value="image/png">image/png</option>
          <option value="image/webp">image/webp</option>
          <option value="image/gif">image/gif</option>
        </select>
        <select className="h-9 px-2 border border-border-hairline rounded-sm text-[13px] bg-paper-bright" value={status} onChange={e => setStatus(e.target.value)}>
          <option value="">全部状态</option>
          <option value="normal">正常</option>
          <option value="deleted">已删除</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-paper-surface border border-border-hairline rounded-sm overflow-hidden mb-4">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="text-ink-muted text-left bg-paper-bg">
              <th className="p-2.5 font-normal">图片 ID</th>
              <th className="p-2.5 font-normal">缩略图</th>
              <th className="p-2.5 font-normal">文件名</th>
              <th className="p-2.5 font-normal">MIME</th>
              <th className="p-2.5 font-normal text-right">大小</th>
              <th className="p-2.5 font-normal">上传者</th>
              <th className="p-2.5 font-normal">状态</th>
              <th className="p-2.5 font-normal">引用</th>
              <th className="p-2.5 font-normal">时间</th>
              <th className="p-2.5 font-normal w-20">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-t border-border-hairline">
              <td colSpan={10} className="p-8 text-center text-ink-muted text-[13px]">功能未接入 — 暂无数据</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4 mb-4 max-md:grid-cols-1">
        {[
          { label: '总图片数', value: '—' },
          { label: '已删除', value: '—' },
          { label: '孤儿图片', value: '—' },
        ].map(s => (
          <div key={s.label} className="bg-paper-surface border border-border-hairline rounded-sm p-4">
            <span className="text-[12px] text-ink-muted block">{s.label}</span>
            <span className="text-xl font-bold text-ink-primary font-serif">{s.value}</span>
          </div>
        ))}
      </div>

      <NotConnectedPanel title="图片治理接口未接入" missingApis={['GET /admin/images', 'POST /admin/images/:id/soft_delete', 'POST /admin/images/:id/restore']}>
        <p>当前后端未实现管理端图片治理接口。未来支持：图片列表、违规标记、软删除、恢复、孤儿图片清理。图片使用软删除和对象存储清理，删除前需检查引用。</p>
      </NotConnectedPanel>
    </div>
  );
}
