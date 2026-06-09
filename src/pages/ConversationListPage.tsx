import { PageHeader } from '@/components/layout/PageHeader';
import { NotConnectedPanel } from '@/components/feedback/NotConnected';

export default function ConversationListPage() {
  return (
    <div>
      <PageHeader title="争议取证" description="查看争议订单的授权会话记录" />
      <NotConnectedPanel title="争议取证功能尚未接入" missingApis={['GET /admin/conversations', 'GET /admin/conversations/:id/messages']}>
        <p>仅在订单争议授权场景下可查看会话。普通管理员不能随意浏览全站私聊。</p>
      </NotConnectedPanel>
    </div>
  );
}
