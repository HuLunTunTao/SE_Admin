import { PageHeader } from '@/components/layout/PageHeader';
import { NotConnectedPanel } from '@/components/feedback/NotConnected';

export default function TransactionListPage() {
  return (
    <div>
      <PageHeader title="钱包流水" description="查看所有模拟钱包交易记录" />
      <NotConnectedPanel title="钱包流水功能尚未接入" missingApis={['GET /admin/transactions']}>
        <p>当前后端未实现管理端钱包流水接口。未来支持按用户、订单、类型、时间范围筛选。</p>
      </NotConnectedPanel>
    </div>
  );
}
