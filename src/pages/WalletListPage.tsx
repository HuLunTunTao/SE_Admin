import { PageHeader } from '@/components/layout/PageHeader';
import { NotConnectedPanel } from '@/components/feedback/NotConnected';

export default function WalletListPage() {
  return (
    <div>
      <PageHeader title="钱包管理" description="查看和管理模拟钱包" />
      <NotConnectedPanel title="钱包管理功能尚未接入" missingApis={['GET /admin/wallets', 'GET /admin/wallets/:user_id']}>
        <p>当前后端未实现管理端钱包列表和详情接口。未来支持：钱包列表、余额查看、冻结/解冻、调额。</p>
      </NotConnectedPanel>
    </div>
  );
}
