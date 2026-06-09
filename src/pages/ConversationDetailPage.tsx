import { useParams } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { NotConnectedPanel } from '@/components/feedback/NotConnected';

export default function ConversationDetailPage() {
  const { conversationId } = useParams<{ conversationId: string }>();
  return (
    <div>
      <PageHeader title={`会话详情 — #${conversationId}`} />
      <NotConnectedPanel title="会话取证详情尚未接入" missingApis={['GET /admin/conversations/:id/messages', 'POST /admin/messages/:id/hide']}>
        <p>仅在订单争议授权场景下可查看会话消息。未来支持：查看消息记录、标记违规消息、限制会话。</p>
        <p className="mt-2 text-ink-muted">查看消息必须写审计日志。普通管理员不能随意浏览全站私聊。</p>
      </NotConnectedPanel>
    </div>
  );
}
