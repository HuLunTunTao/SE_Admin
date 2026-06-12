import { useState } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getOrder, closeOrder, resolveDispute } from '@/api/admin-api';
import { queryKeys } from '@/api/query-keys';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatusBadge } from '@/components/data-display/StatusBadge';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { useToast } from '@/components/feedback/useToast';
import { formatUnixSeconds, formatPrice } from '@/utils/format';
import type { ApiError, ResolveDisputeInput } from '@/api/types';

type ResolveAction = 'complete' | 'refund' | 'rejected_continue' | 'platform_close_refund' | 'platform_close_complete';

interface ResolveDialogState {
  action: ResolveAction;
  title: string;
  message: string;
}

const RESOLVE_LABELS: Record<ResolveAction, { label: string; description: string }> = {
  rejected_continue: {
    label: '驳回争议，继续交易',
    description: '驳回争议申请，将托管资金解冻为 held 状态，订单回到 escrowed。',
  },
  complete: {
    label: '判定完成',
    description: '确认买家已收到商品且交易无误，将托管资金释放给卖家，订单标记为已完成。',
  },
  refund: {
    label: '退款买家',
    description: '取消交易并将托管资金全额退还给买家，订单状态变更为已退款。',
  },
  platform_close_refund: {
    label: '违规关闭（退款买家）',
    description: '因违反平台规则强制关闭，托管资金退还给买家。将写入操作日志。',
  },
  platform_close_complete: {
    label: '违规关闭（结算卖家）',
    description: '因违反平台规则强制关闭，托管资金结算给卖家。将写入操作日志。',
  },
};

export default function DisputeDetailPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [closeDialog, setCloseDialog] = useState(false);

  const { data: order, isLoading } = useQuery({
    queryKey: queryKeys.order(orderId!),
    queryFn: () => getOrder(orderId!).then(r => r.data),
    enabled: !!orderId,
  });

  const closeMutation = useMutation({
    mutationFn: (reason: string) => closeOrder(orderId!, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.order(orderId!) });
      setCloseDialog(false);
      showToast('已关闭', 'success');
    },
    onError: (err: ApiError) => showToast(err.detail || '操作失败', 'error'),
  });

  const [resolveDialog, setResolveDialog] = useState<ResolveDialogState | null>(null);

  const resolveMutation = useMutation({
    mutationFn: (data: ResolveDisputeInput) => resolveDispute(orderId!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.order(orderId!) });
      setResolveDialog(null);
      showToast('裁决已生效', 'success');
    },
    onError: (err: ApiError) => showToast(err.detail || '操作失败', 'error'),
  });

  const handleResolveConfirm = (adminNote?: string) => {
    if (!resolveDialog || resolveMutation.isPending) return;
    const action = resolveDialog.action;
    const base: ResolveDisputeInput = { dispute_result: action === 'rejected_continue' ? action : action === 'complete' ? 'complete_order' : action === 'refund' ? 'refund_buyer' : 'platform_closed', admin_note: adminNote || undefined };
    if (action === 'platform_close_refund') {
      resolveMutation.mutate({ ...base, dispute_result: 'platform_closed', fund_action: 'refund_buyer' });
    } else if (action === 'platform_close_complete') {
      resolveMutation.mutate({ ...base, dispute_result: 'platform_closed', fund_action: 'complete_order' });
    } else {
      resolveMutation.mutate({ ...base, dispute_result: action === 'rejected_continue' ? 'rejected_continue' : action === 'complete' ? 'complete_order' : 'refund_buyer' });
    }
  };

  if (isLoading) return <div className="p-10 text-ink-muted">加载中…</div>;
  if (!order) return <div className="p-10 text-ink-muted">订单不存在</div>;

  const from = searchParams.get('from');

  return (
    <div>
      <PageHeader
        title={`争议订单 #${order.order_id}`}
        description="处理买卖双方的交易争议"
        actions={
          from ? (
            <Link to={from} className="px-3 py-1 border border-border-hairline rounded-sm text-[13px] text-ink-secondary no-underline">
              ← 返回列表
            </Link>
          ) : undefined
        }
      />

      <div className="grid grid-cols-[2fr_1fr] gap-6 max-lg:grid-cols-1">
        {/* Left: order details */}
        <div className="space-y-4">
          {/* Status and basic info */}
          <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
            <div className="flex items-center gap-3 mb-4">
              <StatusBadge status={order.status} />
              <span className="text-2xl font-bold font-serif">{formatPrice(order.price)}</span>
            </div>
            <table className="w-full text-sm">
              <tbody>
                <tr>
                  <td className="py-1.5 text-ink-muted pr-4 w-20">商品</td>
                  <td>
                    <Link to={`/items/${order.item_id}`} className="text-cau-green">
                      {order.item_name}
                    </Link>
                    <span className="text-ink-muted text-[12px] ml-2">#{order.item_id}</span>
                  </td>
                </tr>
                <tr>
                  <td className="py-1.5 text-ink-muted">买家</td>
                  <td>
                    <Link to={`/users/${order.buyer_id}`} className="text-cau-green">
                      买家 #{order.buyer_id}
                    </Link>
                  </td>
                </tr>
                <tr>
                  <td className="py-1.5 text-ink-muted">卖家</td>
                  <td>
                    <Link to={`/users/${order.seller_id}`} className="text-cau-green">
                      卖家 #{order.seller_id}
                    </Link>
                  </td>
                </tr>
                <tr>
                  <td className="py-1.5 text-ink-muted">创建</td>
                  <td>{formatUnixSeconds(order.created_at)}</td>
                </tr>
                {order.closed_reason && (
                  <tr>
                    <td className="py-1.5 text-ink-muted">关闭原因</td>
                    <td className="text-danger">{order.closed_reason}</td>
                  </tr>
                )}
                {order.closed_by_admin_id && (
                  <tr>
                    <td className="py-1.5 text-ink-muted">关闭操作员</td>
                    <td>管理员 #{order.closed_by_admin_id}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Status timeline */}
          <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
            <h3 className="font-serif text-[15px] text-ink-primary mb-3">状态变迁</h3>
            <div className="flex items-center gap-2 text-[13px]">
              <span className="px-2 py-0.5 bg-paper-bg rounded-sm text-ink-secondary">pending_payment</span>
              <span className="text-ink-muted">→</span>
              <span className="px-2 py-0.5 bg-paper-bg rounded-sm text-ink-secondary">escrowed</span>
              <span className="text-ink-muted">→</span>
              <span className="px-2 py-0.5 bg-cau-gold-wash rounded-sm text-cau-gold font-medium">disputed</span>
            </div>
            <p className="text-[12px] text-ink-muted mt-3">
              订单进入争议状态后的后续状态由争议裁决决定：完成 → completed，退款 → refunded，违规关闭 → closed。
            </p>
          </div>
        </div>

        {/* Right: actions */}
        <div className="space-y-4">
          {/* Dispute resolution actions */}
          <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
            <h3 className="font-serif text-[15px] text-ink-primary mb-1">争议裁决</h3>
            <p className="text-[12px] text-ink-muted mb-3">选择裁决结果。需要填写处理备注，操作将写入日志。</p>
            <div className="flex flex-col gap-2">
              {/* 驳回争议 */}
              <button
                onClick={() => setResolveDialog({ action: 'rejected_continue', title: '驳回争议，继续交易', message: '确认驳回争议？托管将解冻为 held，订单回到 escrowed。' })}
                className="text-left px-3 py-2.5 border border-cau-green bg-cau-green-wash text-cau-green rounded-sm text-[13px] cursor-pointer hover:opacity-90"
              >
                <span className="font-medium">{RESOLVE_LABELS.rejected_continue.label}</span>
                <span className="block text-[12px] text-ink-muted mt-0.5 leading-relaxed">{RESOLVE_LABELS.rejected_continue.description}</span>
              </button>
              {/* 判定完成 */}
              <button
                onClick={() => setResolveDialog({ action: 'complete', title: '判定完成', message: '确认释放托管资金给卖家，订单标记为已完成？' })}
                className="text-left px-3 py-2.5 border border-cau-gold bg-cau-gold-wash text-cau-gold rounded-sm text-[13px] cursor-pointer hover:opacity-90"
              >
                <span className="font-medium">{RESOLVE_LABELS.complete.label}</span>
                <span className="block text-[12px] text-ink-muted mt-0.5 leading-relaxed">{RESOLVE_LABELS.complete.description}</span>
              </button>
              {/* 退款买家 */}
              <button
                onClick={() => setResolveDialog({ action: 'refund', title: '退款买家', message: '确认将托管资金全额退还给买家，订单变更为已退款？' })}
                className="text-left px-3 py-2.5 border border-cau-gold bg-cau-gold-wash text-cau-gold rounded-sm text-[13px] cursor-pointer hover:opacity-90"
              >
                <span className="font-medium">{RESOLVE_LABELS.refund.label}</span>
                <span className="block text-[12px] text-ink-muted mt-0.5 leading-relaxed">{RESOLVE_LABELS.refund.description}</span>
              </button>
              {/* 违规关闭（退款买家） */}
              <button
                onClick={() => setResolveDialog({ action: 'platform_close_refund', title: '违规关闭（退款买家）', message: '确认违规关闭订单并将托管资金退还给买家？此操作不可恢复。' })}
                className="text-left px-3 py-2.5 border border-danger bg-danger-wash text-danger rounded-sm text-[13px] cursor-pointer hover:opacity-90"
              >
                <span className="font-medium">{RESOLVE_LABELS.platform_close_refund.label}</span>
                <span className="block text-[12px] text-ink-muted mt-0.5 leading-relaxed">{RESOLVE_LABELS.platform_close_refund.description}</span>
              </button>
              {/* 违规关闭（结算卖家） */}
              <button
                onClick={() => setResolveDialog({ action: 'platform_close_complete', title: '违规关闭（结算卖家）', message: '确认违规关闭订单并将托管资金结算给卖家？此操作不可恢复。' })}
                className="text-left px-3 py-2.5 border border-danger bg-danger-wash text-danger rounded-sm text-[13px] cursor-pointer hover:opacity-90"
              >
                <span className="font-medium">{RESOLVE_LABELS.platform_close_complete.label}</span>
                <span className="block text-[12px] text-ink-muted mt-0.5 leading-relaxed">{RESOLVE_LABELS.platform_close_complete.description}</span>
              </button>
              {/* 查看证据 — still not connected */}
              <button
                onClick={() => showToast('私聊证据查看功能暂未接入', 'warning')}
                className="text-left px-3 py-2.5 border border-border-hairline bg-paper-bg text-ink-secondary rounded-sm text-[13px] cursor-pointer hover:opacity-90"
              >
                <span className="font-medium">查看授权会话证据</span>
                <span className="block text-[12px] text-ink-muted mt-0.5 leading-relaxed">查看买家和卖家在订单争议期间的聊天记录。仅在争议授权场景下可查看，需写审计日志。</span>
              </button>
            </div>
          </div>

          {/* Close order — works with real API */}
          <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
            <h3 className="font-serif text-[15px] text-ink-primary mb-1">订单操作</h3>
            <p className="text-[12px] text-ink-muted mb-3">仅 pending_payment 状态的订单可关闭。关闭后不可恢复。</p>
            <button
              onClick={() => setCloseDialog(true)}
              className="h-9 border border-danger bg-transparent text-danger rounded-sm text-sm cursor-pointer w-full hover:bg-danger hover:text-white"
            >
              关闭订单
            </button>
          </div>

          {/* Navigation links */}
          <div className="bg-paper-surface border border-border-hairline rounded-sm p-4">
            <h3 className="text-[13px] text-ink-muted mb-2 uppercase tracking-wider">关联对象</h3>
            <div className="flex flex-col gap-1.5 text-[13px]">
              <Link to={`/items/${order.item_id}`} className="text-cau-green no-underline hover:underline">
                商品: {order.item_name}
              </Link>
              <Link to={`/users/${order.buyer_id}`} className="text-cau-green no-underline hover:underline">
                买家 #{order.buyer_id}
              </Link>
              <Link to={`/users/${order.seller_id}`} className="text-cau-green no-underline hover:underline">
                卖家 #{order.seller_id}
              </Link>
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={closeDialog}
        title="关闭订单"
        message={`确认关闭订单 #${order.order_id}？此操作不可恢复。`}
        confirmLabel="关闭"
        danger
        requireReason
        reasonLabel="关闭原因"
        onConfirm={r => closeMutation.mutate(r || '')}
        onCancel={() => setCloseDialog(false)}
      />

      <ConfirmDialog
        open={resolveDialog !== null}
        title={resolveDialog?.title ?? ''}
        message={resolveDialog?.message ?? ''}
        confirmLabel={resolveDialog?.action.startsWith('platform_close') ? '违规关闭' : '确认裁决'}
        danger={resolveDialog?.action.startsWith('platform_close') ?? false}
        requireReason
        reasonLabel="处理备注"
        onConfirm={r => handleResolveConfirm(r)}
        onCancel={() => setResolveDialog(null)}
      />
    </div>
  );
}
