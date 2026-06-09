import { useParams } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { NotConnectedPanel } from '@/components/feedback/NotConnected';

export default function EscrowDetailPage() {
  const { orderId } = useParams<{ orderId: string }>();
  return (
    <div>
      <PageHeader title={`托管详情 — 订单 #${orderId}`} />
      <NotConnectedPanel title="托管资金链尚未接入" missingApis={['GET /admin/escrows/:order_id']}>
        <p>资金链: 买家钱包 → payment_hold 流水 → 托管账户 → settlement 流水 → 卖家钱包</p>
      </NotConnectedPanel>
    </div>
  );
}
