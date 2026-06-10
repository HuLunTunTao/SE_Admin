import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getOrder } from '@/api/admin-api';
import { queryKeys } from '@/api/query-keys';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatusBadge } from '@/components/data-display/StatusBadge';
import { NotConnectedPanel, NotConnectedAction } from '@/components/feedback/NotConnected';
import { useToast } from '@/components/feedback/useToast';
import { formatUnixSeconds, formatPrice } from '@/utils/format';

export default function EscrowDetailPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const { showToast } = useToast();

  const { data: order } = useQuery({
    queryKey: queryKeys.order(orderId!),
    queryFn: () => getOrder(orderId!).then(r => r.data),
    enabled: !!orderId,
  });

  return (
    <div>
      <PageHeader title={`托管详情 — 订单 #${orderId}`} description="查看模拟托管资金状态和资金链路" />

      <div className="bg-cau-gold-wash border border-cau-gold rounded-sm px-4 py-2.5 mb-4 text-[13px] text-cau-gold leading-relaxed">
        ⚠ 仅用于课程演示的模拟托管，不代表真实资金。托管资金处置必须依附订单争议裁决。
      </div>

      {/* Order info — real data from getOrder */}
      {order && (
        <div className="bg-paper-surface border border-border-hairline rounded-sm p-5 mb-4">
          <h3 className="font-serif text-[15px] text-ink-primary mb-3">关联订单</h3>
          <div className="flex items-center gap-3 mb-3">
            <StatusBadge status={order.status} />
            <Link to={`/orders/${order.order_id}`} className="text-cau-green text-sm">
              {order.item_name} — {formatPrice(order.price)}
            </Link>
          </div>
          <div className="grid grid-cols-3 gap-4 text-[13px]">
            <div>
              <span className="text-ink-muted block">买家</span>
              <Link to={`/users/${order.buyer_id}`} className="text-cau-green">买家 #{order.buyer_id}</Link>
            </div>
            <div>
              <span className="text-ink-muted block">卖家</span>
              <Link to={`/users/${order.seller_id}`} className="text-cau-green">卖家 #{order.seller_id}</Link>
            </div>
            <div>
              <span className="text-ink-muted block">创建时间</span>
              <span className="text-ink-secondary">{formatUnixSeconds(order.created_at)}</span>
            </div>
          </div>
        </div>
      )}

      {/* Money flow visualization */}
      <div className="bg-paper-surface border border-border-hairline rounded-sm p-5 mb-4">
        <h3 className="font-serif text-[15px] text-ink-primary mb-4">资金链路</h3>
        <div className="flex items-center justify-center gap-2 text-[13px] flex-wrap">
          <div className="bg-paper-bg border border-border-hairline rounded-sm px-4 py-2 text-center">
            <span className="block text-ink-muted text-[11px] mb-0.5">买家钱包</span>
            <span className="text-ink-primary font-medium">用户 #{order?.buyer_id || '—'}</span>
          </div>
          <div className="flex flex-col items-center text-[11px] text-ink-muted">
            <span>payment_hold</span>
            <span className="text-lg">→</span>
          </div>
          <div className="bg-cau-gold-wash border border-cau-gold rounded-sm px-4 py-2 text-center">
            <span className="block text-ink-muted text-[11px] mb-0.5">托管账户</span>
            <span className="text-cau-gold font-medium">模拟托管</span>
          </div>
          <div className="flex flex-col items-center text-[11px] text-ink-muted">
            <span>settlement</span>
            <span className="text-lg">→</span>
          </div>
          <div className="bg-paper-bg border border-border-hairline rounded-sm px-4 py-2 text-center">
            <span className="block text-ink-muted text-[11px] mb-0.5">卖家钱包</span>
            <span className="text-ink-primary font-medium">用户 #{order?.seller_id || '—'}</span>
          </div>
        </div>
        <div className="flex justify-center mt-3">
          <div className="flex flex-col items-center text-[11px] text-ink-muted">
            <span>refund</span>
            <span className="text-lg">↓</span>
          </div>
        </div>
        <div className="flex justify-center">
          <div className="bg-paper-bg border border-border-hairline rounded-sm px-4 py-2 text-center">
            <span className="block text-ink-muted text-[11px] mb-0.5">买家钱包（退款）</span>
            <span className="text-ink-primary font-medium">用户 #{order?.buyer_id || '—'}</span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="bg-paper-surface border border-border-hairline rounded-sm p-5 mb-4">
        <h3 className="font-serif text-[15px] text-ink-primary mb-3">资金处置操作</h3>
        <p className="text-[12px] text-ink-muted mb-3">所有操作必须依附订单争议裁决，不能直接修改托管状态。</p>
        <div className="flex flex-col gap-2">
          <div onClick={() => showToast('当前功能未接入', 'warning')}>
            <NotConnectedAction label="释放资金给卖家" />
          </div>
          <div onClick={() => showToast('当前功能未接入', 'warning')}>
            <NotConnectedAction label="退款给买家" />
          </div>
          <div onClick={() => showToast('当前功能未接入', 'warning')}>
            <NotConnectedAction label="关闭托管" />
          </div>
        </div>
      </div>

      <NotConnectedPanel title="托管详情接口未接入" missingApis={['GET /admin/escrows/:order_id']}>
        <p>当前后端未实现管理端托管详情接口。资金链为规划展示，release/settlement/refund 均为模拟流程。</p>
      </NotConnectedPanel>
    </div>
  );
}
