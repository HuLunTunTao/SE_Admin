import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getOrder, resolveDispute } from '@/api/admin-api';
import { queryKeys } from '@/api/query-keys';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatusBadge } from '@/components/data-display/StatusBadge';
import { useToast } from '@/components/feedback/useToast';
import { formatUnixSeconds } from '@/utils/format';

function fmtBalance(cents: string): string {
  return `¥${cents}`;
}

const ESCROW_STATUS_LABELS: Record<string, string> = {
  held: '资金在托管中',
  frozen: '资金已冻结（争议）',
  released: '已释放给卖家',
  refunded: '已退还给买家',
  closed: '已关闭',
};

export default function EscrowDetailPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [showConfirm, setShowConfirm] = useState<'refund_buyer' | 'complete_order' | null>(null);

  const { data: order, isLoading } = useQuery({
    queryKey: queryKeys.order(orderId!),
    queryFn: () => getOrder(orderId!).then((r) => r.data),
    enabled: !!orderId,
  });

  const resolveMutation = useMutation({
    mutationFn: (fundAction: 'refund_buyer' | 'complete_order') =>
      resolveDispute(orderId!, {
        dispute_result: 'platform_closed',
        fund_action: fundAction,
      }),
    onSuccess: () => {
      showToast('资金处置成功', 'success');
      setShowConfirm(null);
      queryClient.invalidateQueries({ queryKey: queryKeys.order(orderId!) });
    },
    onError: (err: unknown) => {
      showToast((err as { detail?: string })?.detail ?? '操作失败', 'error');
    },
  });

  if (isLoading) {
    return (
      <div>
        <PageHeader title="托管详情" description="加载中…" />
        <div className="p-8 text-center text-ink-muted text-[13px]">加载中…</div>
      </div>
    );
  }

  if (!order) {
    return (
      <div>
        <PageHeader title="托管详情" description="订单不存在" />
        <div className="p-8 text-center text-ink-muted text-[13px]">
          该订单不存在。<Link to="/finance/escrows" className="text-cau-green ml-2">返回列表</Link>
        </div>
      </div>
    );
  }

  const escrowStatus = order.escrow_status;
  const escrowAmount = order.escrow_amount;
  const hasEscrow = escrowStatus && escrowAmount;
  const isDisputed = order.status === 'disputed';

  return (
    <div>
      <PageHeader
        title={`托管详情 — 订单 #${orderId}`}
        description="查看模拟托管资金状态和资金链路"
        actions={
          <Link to={`/orders/${orderId}`} className="px-3 py-1 border border-border-hairline rounded-sm text-[13px] text-ink-secondary no-underline">
            查看订单 →
          </Link>
        }
      />

      <div className="bg-cau-gold-wash border border-cau-gold rounded-sm px-4 py-2.5 mb-4 text-[13px] text-cau-gold leading-relaxed">
        ⚠ 仅用于课程演示的模拟托管。所有资金操作必须依附订单争议裁决，不可直接修改托管状态。
      </div>

      {/* Order info */}
      <div className="bg-paper-surface border border-border-hairline rounded-sm p-5 mb-4">
        <h3 className="font-serif text-[15px] text-ink-primary mb-3">订单信息</h3>
        <div className="grid grid-cols-2 gap-3 text-[13px]">
          <div><span className="text-ink-muted">商品: </span>{order.item_name}</div>
          <div><span className="text-ink-muted">金额: </span><span className="font-bold">{fmtBalance(order.price)}</span></div>
          <div>
            <span className="text-ink-muted">买家: </span>
            <Link to={`/users/${order.buyer_id}`} className="text-cau-green">
              {order.buyer_nickname ?? `用户 #${order.buyer_id}`}
            </Link>
          </div>
          <div>
            <span className="text-ink-muted">卖家: </span>
            <Link to={`/users/${order.seller_id}`} className="text-cau-green">
              {order.seller_nickname ?? `用户 #${order.seller_id}`}
            </Link>
          </div>
          <div><span className="text-ink-muted">订单状态: </span><StatusBadge status={order.status} /></div>
          <div><span className="text-ink-muted">创建时间: </span>{formatUnixSeconds(order.created_at)}</div>
        </div>
      </div>

      {/* Escrow / Money flow */}
      <div className="bg-paper-surface border border-border-hairline rounded-sm p-5 mb-4">
        <h3 className="font-serif text-[15px] text-ink-primary mb-3">资金链路</h3>

        {!hasEscrow ? (
          <p className="text-[13px] text-ink-muted">该订单暂无托管记录（可能尚未付款或已结束）。</p>
        ) : (
          <>
            {/* Money flow visualization */}
            <div className="flex items-center gap-2 mb-4 text-[13px] flex-wrap">
              <Link to={`/finance/wallets/${order.buyer_id}`} className="px-3 py-1.5 border border-border-hairline rounded-sm bg-paper-bright text-cau-green no-underline">
                买家钱包
              </Link>
              <span className="text-ink-muted">→</span>
              <span className={`px-3 py-1.5 border rounded-sm text-center ${escrowStatus === 'held' ? 'bg-cau-green-wash border-cau-green text-cau-green' : escrowStatus === 'frozen' ? 'bg-cau-red-wash border-cau-red text-cau-red' : 'bg-paper-bg border-border-hairline text-ink-muted'}`}>
                托管账户 {fmtBalance(escrowAmount)} ({ESCROW_STATUS_LABELS[escrowStatus] ?? escrowStatus})
              </span>
              <span className="text-ink-muted">{escrowStatus === 'released' ? '✓' : '→'}</span>
              <Link to={`/finance/wallets/${order.seller_id}`} className="px-3 py-1.5 border border-border-hairline rounded-sm bg-paper-bright text-cau-green no-underline">
                卖家钱包
              </Link>
              {escrowStatus === 'refunded' && (
                <>
                  <span className="text-ink-muted">←</span>
                  <span className="px-3 py-1.5 border border-border-hairline rounded-sm bg-paper-bright text-cau-red">已退款</span>
                </>
              )}
            </div>

            <div className="text-[12px] text-ink-muted mb-2">
              托管金额: <span className="font-bold">{fmtBalance(escrowAmount)}</span> · 状态: <span className={escrowStatus === 'frozen' ? 'text-cau-red' : 'text-cau-green'}>{ESCROW_STATUS_LABELS[escrowStatus] ?? escrowStatus}</span>
            </div>
          </>
        )}
      </div>

      {/* Dispute resolution actions (only for disputed orders) */}
      {isDisputed && hasEscrow && (
        <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
          <h3 className="font-serif text-[15px] text-ink-primary mb-3">争议资金处置</h3>
          <p className="text-[12px] text-ink-muted mb-3">
            当前订单处于争议状态，托管资金已冻结。选择以下操作处置冻结资金：
          </p>
          <div className="flex gap-2">
            <button
              className="px-4 h-9 bg-cau-red text-white rounded-sm text-[13px] cursor-pointer disabled:opacity-50"
              disabled={resolveMutation.isPending}
              onClick={() => setShowConfirm('refund_buyer')}
            >
              退款给买家
            </button>
            <button
              className="px-4 h-9 bg-cau-green text-white rounded-sm text-[13px] cursor-pointer disabled:opacity-50"
              disabled={resolveMutation.isPending}
              onClick={() => setShowConfirm('complete_order')}
            >
              结算给卖家
            </button>
          </div>
        </div>
      )}

      {!isDisputed && hasEscrow && (
        <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
          <h3 className="font-serif text-[15px] text-ink-primary mb-3">资金处置</h3>
          <p className="text-[12px] text-ink-muted">
            该订单托管资金由正常交易流程驱动：
            {order.status === 'escrowed' && ' 买家确认收货后将自动结算给卖家，或买家/卖家取消后退还买家。'}
            {order.status === 'shipped' && ' 等待买家确认收货后自动结算。'}
            {order.status === 'completed' && ' 资金已释放给卖家，交易完成。'}
            {order.status === 'refunded' && ' 资金已退还给买家。'}
            {order.status !== 'escrowed' && order.status !== 'shipped' && order.status !== 'completed' && order.status !== 'refunded' && ' 如需介入，请先将订单标记为争议。'}
          </p>
        </div>
      )}

      {/* Confirm dialog */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50" onClick={() => setShowConfirm(null)}>
          <div className="bg-paper-surface rounded-sm p-5 max-w-sm shadow-lg" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-serif text-[15px] text-ink-primary mb-3">
              {showConfirm === 'refund_buyer' ? '确认退款给买家' : '确认结算给卖家'}
            </h3>
            <p className="text-[13px] text-ink-secondary mb-4">
              {showConfirm === 'refund_buyer'
                ? `将托管资金 ${fmtBalance(escrowAmount ?? '0.00')} 退还给买家，订单关闭。`
                : `将托管资金 ${fmtBalance(escrowAmount ?? '0.00')} 结算给卖家，订单关闭。`
              }
            </p>
            <div className="flex gap-2 justify-end">
              <button className="px-4 h-9 border border-border-hairline rounded-sm text-[13px] cursor-pointer" onClick={() => setShowConfirm(null)}>取消</button>
              <button
                className={`px-4 h-9 text-white rounded-sm text-[13px] cursor-pointer ${showConfirm === 'refund_buyer' ? 'bg-cau-red' : 'bg-cau-green'}`}
                disabled={resolveMutation.isPending}
                onClick={() => resolveMutation.mutate(showConfirm)}
              >
                {resolveMutation.isPending ? '处理中…' : '确认'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
