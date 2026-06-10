import { useParams } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { NotConnectedPanel, NotConnectedAction } from '@/components/feedback/NotConnected';
import { useToast } from '@/components/feedback/useToast';

export default function ConversationDetailPage() {
  const { conversationId } = useParams<{ conversationId: string }>();
  const { showToast } = useToast();

  return (
    <div>
      <PageHeader title={`会话详情 — #${conversationId}`} description="查看争议订单的授权会话内容" />

      {/* Security notice */}
      <div className="bg-info-wash border border-info rounded-sm px-4 py-2.5 mb-4 text-[13px] text-info leading-relaxed">
        ⚠ 您正在查看授权会话内容。此操作将被记录到审计日志。仅在订单争议授权场景下可进入。
      </div>

      <div className="grid grid-cols-[3fr_1fr] gap-6 max-lg:grid-cols-1">
        {/* Left: Message timeline */}
        <div>
          {/* Session header */}
          <div className="bg-paper-surface border border-border-hairline rounded-sm p-4 mb-4">
            <div className="flex gap-6 text-[13px]">
              <span className="text-ink-muted">关联订单: <span className="text-ink-secondary">—</span></span>
              <span className="text-ink-muted">参与者: <span className="text-ink-secondary">买家 — / 卖家 —</span></span>
              <span className="text-ink-muted">消息数: <span className="text-ink-secondary">—</span></span>
              <span className="text-ink-muted">状态: <span className="text-cau-gold">—</span></span>
            </div>
          </div>

          {/* Messages — chat-like UI */}
          <div className="space-y-3 mb-4">
            {/* Message from buyer */}
            <div className="flex justify-start">
              <div className="max-w-[70%] bg-paper-surface border border-border-hairline rounded-sm px-4 py-2.5">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[11px] text-cau-green font-medium">买家 #1</span>
                  <span className="text-[10px] text-ink-muted">2026-06-01 10:30</span>
                </div>
                <p className="text-[13px] text-ink-secondary leading-relaxed">商品与描述不符，收到的教材有缺页。</p>
                <div className="flex justify-end mt-1">
                  <span className="text-[11px] text-cau-gold cursor-pointer" onClick={() => showToast('当前功能未接入', 'warning')}>隐藏</span>
                </div>
              </div>
            </div>

            {/* Message from seller */}
            <div className="flex justify-end">
              <div className="max-w-[70%] bg-cau-green-wash border border-cau-green rounded-sm px-4 py-2.5">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[11px] text-cau-green font-medium">卖家 #2</span>
                  <span className="text-[10px] text-ink-muted">2026-06-01 11:15</span>
                </div>
                <p className="text-[13px] text-ink-secondary leading-relaxed">发货前已拍照确认，课本是完整的。可能是物流途中损坏。</p>
                <div className="flex justify-end mt-1">
                  <span className="text-[11px] text-cau-gold cursor-pointer" onClick={() => showToast('当前功能未接入', 'warning')}>隐藏</span>
                </div>
              </div>
            </div>

            {/* More placeholder */}
            <p className="text-center text-[12px] text-ink-muted py-2">— 以上为规划展示的示例消息，实际数据尚未接入 —</p>
          </div>

          <NotConnectedPanel title="会话消息接口未接入" missingApis={['GET /admin/conversations/:id/messages', 'POST /admin/messages/:id/hide']}>
            <p>当前后端未实现会话消息列表接口。示例消息仅为规划展示，不代表真实数据。消息隐藏/限制会话为规划能力，禁止通用删除。</p>
          </NotConnectedPanel>
        </div>

        {/* Right: Actions */}
        <div className="space-y-4">
          <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
            <h3 className="font-serif text-[15px] text-ink-primary mb-3">会话治理</h3>
            <div className="flex flex-col gap-2">
              <div onClick={() => showToast('当前功能未接入', 'warning')}>
                <NotConnectedAction label="限制会话" />
              </div>
              <div onClick={() => showToast('当前功能未接入', 'warning')}>
                <NotConnectedAction label="解除限制" />
              </div>
            </div>
            <p className="text-[12px] text-ink-muted mt-3">限制后双方无法继续发送消息。仅可在争议授权场景下操作。</p>
          </div>

          <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
            <h3 className="font-serif text-[15px] text-ink-primary mb-3">审计记录</h3>
            <p className="text-[12px] text-ink-muted">
              每次查看会话内容均会记录到审计日志，包含管理员 ID、会话 ID、查看时间。
            </p>
          </div>

          <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
            <h3 className="font-serif text-[15px] text-ink-primary mb-3 text-cau-gold">规划能力</h3>
            <ul className="text-[12px] text-ink-muted space-y-1.5 list-disc pl-4">
              <li>标记违规消息（隐藏）</li>
              <li>冻结/限制会话</li>
              <li>导出会话记录</li>
              <li>关联订单争议状态</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
