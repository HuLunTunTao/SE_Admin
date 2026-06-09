import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getOrder, closeOrder } from '@/api/admin-api';
import { queryKeys } from '@/api/query-keys';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatusBadge } from '@/components/data-display/StatusBadge';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { NotConnectedAction } from '@/components/feedback/NotConnected';
import { useToast } from '@/components/feedback/useToast';
import { formatUnixSeconds, formatPrice } from '@/utils/format';
import type { ApiError } from '@/api/types';

export default function DisputeDetailPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const queryClient = useQueryClient(); const { showToast } = useToast();
  const [closeDialog, setCloseDialog] = useState(false);

  const { data: order, isLoading } = useQuery({ queryKey: queryKeys.order(orderId!), queryFn: () => getOrder(orderId!).then(r => r.data), enabled: !!orderId });
  const closeMutation = useMutation({ mutationFn: (reason: string) => closeOrder(orderId!, reason), onSuccess: () => { queryClient.invalidateQueries({ queryKey: queryKeys.order(orderId!) }); setCloseDialog(false); showToast('已关闭', 'success'); }, onError: (err: ApiError) => showToast(err.detail || '操作失败', 'error') });

  if (isLoading) return <div className="p-10 text-ink-muted">加载中…</div>;
  if (!order) return <div className="p-10 text-ink-muted">订单不存在</div>;

  return (
    <div>
      <PageHeader title={`争议订单 #${order.id}`} />
      <div className="grid grid-cols-[2fr_1fr] gap-6 max-lg:grid-cols-1">
        <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
          <StatusBadge status={order.status} />
          <table className="w-full mt-4 text-sm"><tbody>
            <tr><td className="py-2 text-ink-muted pr-4">商品</td><td>{order.item_name}</td></tr>
            <tr><td className="py-2 text-ink-muted">金额</td><td className="font-bold">{formatPrice(order.amount)}</td></tr>
            <tr><td className="py-2 text-ink-muted">买家</td><td>{order.buyer_nickname} (#{order.buyer_id})</td></tr>
            <tr><td className="py-2 text-ink-muted">卖家</td><td>{order.seller_nickname} (#{order.seller_id})</td></tr>
            <tr><td className="py-2 text-ink-muted">创建</td><td>{formatUnixSeconds(order.created_at)}</td></tr>
          </tbody></table>
        </div>
        <div className="bg-paper-surface border border-border-hairline rounded-sm p-5 flex flex-col gap-2">
          <h3 className="text-[15px] mb-1">争议处理</h3>
          <div onClick={() => showToast('当前功能未接入', 'warning')}><NotConnectedAction label="查看授权会话证据" /></div>
          <div onClick={() => showToast('当前功能未接入', 'warning')}><NotConnectedAction label="判定完成" /></div>
          <div onClick={() => showToast('当前功能未接入', 'warning')}><NotConnectedAction label="退款买家" /></div>
          <div onClick={() => showToast('当前功能未接入', 'warning')}><NotConnectedAction label="违规关闭" /></div>
          <div className="border-t border-border-hairline pt-2 mt-2"><button onClick={() => setCloseDialog(true)} className="h-9 border border-danger bg-transparent text-danger rounded-sm text-sm cursor-pointer w-full">关闭订单</button></div>
        </div>
      </div>
      <ConfirmDialog open={closeDialog} title="关闭订单" message={`确认关闭订单 #${order.id}？`} confirmLabel="关闭" danger requireReason reasonLabel="关闭原因" onConfirm={r => closeMutation.mutate(r || '')} onCancel={() => setCloseDialog(false)} />
    </div>
  );
}
