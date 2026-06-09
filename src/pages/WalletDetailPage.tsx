import { useParams } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { NotConnectedPanel, NotConnectedAction } from '@/components/feedback/NotConnected';
import { useToast } from '@/components/feedback/useToast';

export default function WalletDetailPage() {
  const { userId } = useParams<{ userId: string }>();
  const { showToast } = useToast();
  return (
    <div>
      <PageHeader title={`钱包详情 — 用户 #${userId}`} />
      <NotConnectedPanel title="用户钱包详情尚未接入" missingApis={['GET /admin/wallets/:user_id', 'POST /admin/wallets/:user_id/adjust']}>
        <p>当前后端未实现管理端钱包接口。未来支持：可用余额、冻结余额、流水列表、调额操作。</p>
      </NotConnectedPanel>
      <div className="flex gap-2 mt-4">
        <div onClick={() => showToast('当前功能未接入', 'warning')}><NotConnectedAction label="调整余额" /></div>
        <div onClick={() => showToast('当前功能未接入', 'warning')}><NotConnectedAction label="查看流水" /></div>
      </div>
    </div>
  );
}
