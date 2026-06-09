import { PageHeader } from '@/components/layout/PageHeader';
import { NotConnectedPanel } from '@/components/feedback/NotConnected';

export default function EscrowListPage() {
  return (
    <div>
      <PageHeader title="托管账户" description="查看模拟托管资金状态" />
      <NotConnectedPanel title="托管账户管理尚未接入" missingApis={['GET /admin/escrows']}>
        <p>当前后端未实现管理端托管账户接口。未来支持：托管列表、资金链查看、受控释放/退款。</p>
        <p className="mt-2 text-danger">⚠ 仅用于课程演示的模拟托管，不代表真实资金。</p>
      </NotConnectedPanel>
    </div>
  );
}
