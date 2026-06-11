import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { listOrderConversations } from '@/api/admin-api';
import { formatUnixSeconds } from '@/utils/format';

export default function ConversationListPage() {
  const [orderId, setOrderId] = useState('');

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['order-conversations', orderId],
    queryFn: () => listOrderConversations(Number(orderId)).then((r) => r.data),
    enabled: orderId.trim().length > 0 && !Number.isNaN(Number(orderId)),
  });

  const conversations = data?.data?.list ?? [];

  return (
    <div>
      <PageHeader title="争议取证" description="查看争议订单的授权会话记录" />

      <div className="bg-info-wash border border-info rounded-sm px-4 py-2.5 mb-4 text-[13px] text-info leading-relaxed">
        ⚠ 查看消息必须写审计日志。普通管理员不能随意浏览全站私聊。仅在订单争议授权范围内可进入。
      </div>

      <div className="flex gap-2 mb-4 items-center">
        <input
          className="h-9 px-3 border border-border-hairline rounded-sm text-[13px] bg-paper-bright w-36"
          placeholder="订单 ID"
          value={orderId}
          onChange={(e) => setOrderId(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') void refetch(); }}
        />
        <button
          className="h-9 px-3 bg-cau-green text-white rounded-sm text-[13px] cursor-pointer hover:opacity-90"
          onClick={() => void refetch()}
        >
          查询
        </button>
      </div>

      <div className="bg-paper-surface border border-border-hairline rounded-sm overflow-hidden mb-4">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="text-ink-muted text-left bg-paper-bg">
              <th className="p-2.5 font-normal">会话 ID</th>
              <th className="p-2.5 font-normal">关联订单</th>
              <th className="p-2.5 font-normal">参与者</th>
              <th className="p-2.5 font-normal text-right">消息数</th>
              <th className="p-2.5 font-normal">创建时间</th>
              <th className="p-2.5 font-normal w-16">操作</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr className="border-t border-border-hairline">
                <td colSpan={6} className="p-4 text-center text-ink-muted">加载中…</td>
              </tr>
            ) : error ? (
              <tr className="border-t border-border-hairline">
                <td colSpan={6} className="p-4 text-center text-danger text-[13px]">
                  {error instanceof Error ? error.message : '仅争议订单可查询会话'}
                </td>
              </tr>
            ) : conversations.length === 0 ? (
              <tr className="border-t border-border-hairline">
                <td colSpan={6} className="p-4 text-center text-ink-muted">
                  {orderId ? '暂无会话记录' : '输入争议订单 ID 后查询'}
                </td>
              </tr>
            ) : (
              conversations.map((c) => (
                <tr key={c.conversation_id} className="border-t border-border-hairline hover:bg-paper-bg">
                  <td className="p-2.5 text-ink-secondary">#{c.conversation_id}</td>
                  <td className="p-2.5 text-ink-secondary">#{c.order_id}</td>
                  <td className="p-2.5 text-ink-muted text-[12px]">
                    买家 #{c.buyer_id} / 卖家 #{c.seller_id}
                  </td>
                  <td className="p-2.5 text-right text-ink-secondary">{c.message_count}</td>
                  <td className="p-2.5 text-ink-muted">{formatUnixSeconds(c.created_at)}</td>
                  <td className="p-2.5">
                    <Link
                      to={`/evidence/conversations/${c.conversation_id}?orderId=${c.order_id}`}
                      className="text-cau-green text-[12px] no-underline hover:opacity-70"
                    >
                      查看消息
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
