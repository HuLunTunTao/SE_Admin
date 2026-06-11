import { useParams, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PageHeader } from '@/components/layout/PageHeader';
import { useToast } from '@/components/feedback/useToast';
import { listConversationMessages, hideMessage } from '@/api/admin-api';
import { formatUnixSeconds } from '@/utils/format';
import type { ApiError } from '@/api/types';

export default function ConversationDetailPage() {
  const { conversationId } = useParams<{ conversationId: string }>();
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId') ?? '';
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { data, isLoading } = useQuery({
    queryKey: ['conversation-messages', orderId, conversationId],
    queryFn: () =>
      listConversationMessages(Number(orderId), Number(conversationId)).then((r) => r.data),
    enabled: !!orderId && !!conversationId,
  });

  const messages = data?.data?.list ?? [];

  const hideMutation = useMutation({
    mutationFn: (messageId: number) =>
      hideMessage(Number(orderId), Number(conversationId), messageId),
    onSuccess: () => {
      showToast('消息已隐藏', 'success');
      void queryClient.invalidateQueries({ queryKey: ['conversation-messages', orderId, conversationId] });
    },
    onError: (err: ApiError) => showToast(err.detail || '操作失败', 'error'),
  });

  return (
    <div>
      <PageHeader
        title={`会话详情 — #${conversationId}`}
        description="查看争议订单的授权会话内容"
      />

      <div className="bg-info-wash border border-info rounded-sm px-4 py-2.5 mb-4 text-[13px] text-info leading-relaxed">
        ⚠ 您正在查看授权会话内容。此操作将被记录到审计日志。仅在订单争议授权场景下可进入。
      </div>

      <div className="bg-paper-surface border border-border-hairline rounded-sm p-4 mb-4">
        <div className="flex gap-6 text-[13px]">
          <span className="text-ink-muted">关联订单: <span className="text-ink-secondary">#{orderId}</span></span>
          <span className="text-ink-muted">消息数: <span className="text-ink-secondary">{messages.length}</span></span>
        </div>
      </div>

      <div className="space-y-3 mb-4">
        {isLoading ? (
          <p className="text-center text-ink-muted text-[13px] py-4">加载中…</p>
        ) : messages.length === 0 ? (
          <p className="text-center text-ink-muted text-[13px] py-4">暂无消息</p>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.message_id}
              className={`flex ${msg.sender_type === 'buyer' ? 'justify-start' : 'justify-end'}`}
            >
              <div
                className={`max-w-[70%] rounded-sm px-4 py-2.5 ${
                  msg.sender_type === 'buyer'
                    ? 'bg-paper-surface border border-border-hairline'
                    : 'bg-cau-green-wash border border-cau-green'
                } ${msg.hidden ? 'opacity-50' : ''}`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[11px] text-cau-green font-medium">
                    {msg.sender_type === 'buyer' ? '买家' : '卖家'} #{msg.sender_id}
                  </span>
                  <span className="text-[10px] text-ink-muted">
                    {formatUnixSeconds(msg.created_at)}
                  </span>
                  {msg.hidden && (
                    <span className="text-[10px] text-danger">已隐藏</span>
                  )}
                </div>
                <p className="text-[13px] text-ink-secondary leading-relaxed">{msg.content}</p>
                {!msg.hidden && (
                  <div className="flex justify-end mt-1">
                    <button
                      className="text-[11px] text-cau-gold cursor-pointer hover:opacity-70 bg-transparent border-0"
                      disabled={hideMutation.isPending}
                      onClick={() => hideMutation.mutate(msg.message_id)}
                    >
                      隐藏
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
