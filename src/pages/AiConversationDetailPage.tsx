import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useParams, Link } from 'react-router-dom';
import { getAiConversation, listAiConversationMessages, listAiAgentRuns, getAiAgentRun } from '@/api/admin-api';
import { queryKeys } from '@/api/query-keys';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatusBadge } from '@/components/data-display/StatusBadge';
import { formatUnixSeconds } from '@/utils/format';
import type { AiAgentRunSummary, AiToolExecution } from '@/api/types';

export default function AiConversationDetailPage() {
  const { conversationId } = useParams<{ conversationId: string }>();
  const convId = Number(conversationId);
  const [expandedRunId, setExpandedRunId] = useState<number | null>(null);

  const { data: conv } = useQuery({
    queryKey: queryKeys.aiConversation(convId),
    queryFn: () => getAiConversation(convId).then(r => r.data),
    enabled: !Number.isNaN(convId) && convId > 0,
  });

  const { data: msgData, isLoading: msgsLoading } = useQuery({
    queryKey: queryKeys.aiConversationMessages(convId, { page_size: 100 }),
    queryFn: () => listAiConversationMessages(convId, { page_size: 100 }).then(r => r.data),
    enabled: !Number.isNaN(convId) && convId > 0,
  });

  const { data: runs } = useQuery({
    queryKey: queryKeys.aiAgentRuns(convId),
    queryFn: () => listAiAgentRuns(convId).then(r => r.data),
    enabled: !Number.isNaN(convId) && convId > 0,
  });

  // assistant_message_id → runs 关联表
  const runsByMessage = new Map<number, AiAgentRunSummary[]>();
  if (runs) {
    for (const r of runs) {
      const list = runsByMessage.get(r.assistant_message_id) ?? [];
      list.push(r);
      runsByMessage.set(r.assistant_message_id, list);
    }
  }

  const messages = msgData?.list ?? [];

  if (!conv) {
    return <div className="p-8 text-center text-ink-muted">对话不存在</div>;
  }

  return (
    <div>
      <PageHeader
        title={`AI 对话 — #${conv.conversation_id}`}
        description={
          <span>
            <Link to={`/users/${conv.user_id}`} className="text-cau-green">{conv.user_nickname}</Link>
            <span className="text-ink-muted"> · {conv.title} · {conv.message_count} 条消息</span>
          </span>
        }
      />

      <div className="grid grid-cols-[2fr_1fr] gap-6 max-lg:grid-cols-1">
        {/* ── 左侧：统一时间线 ── */}
        <div>
          <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
            <h3 className="font-serif text-[15px] text-ink-primary mb-4">对话时间线</h3>
            {msgsLoading ? (
              <p className="text-ink-muted text-[13px]">加载中…</p>
            ) : messages.length === 0 ? (
              <p className="text-ink-muted text-[13px]">暂无消息</p>
            ) : (
              <div className="flex flex-col gap-4">
                {messages.map(m => {
                  const msgRuns = m.role === 'assistant' ? (runsByMessage.get(m.message_id) ?? []) : [];
                  return (
                    <TimelineMessage
                      key={m.message_id}
                      message={m}
                      runs={msgRuns}
                      expandedRunId={expandedRunId}
                      convId={convId}
                      onToggleRun={setExpandedRunId}
                    />
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* ── 右侧：对话元数据 ── */}
        <div className="flex flex-col gap-4">
          <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
            <h3 className="font-serif text-[15px] text-ink-primary mb-3">对话信息</h3>
            <div className="text-[13px] space-y-1.5">
              <div><span className="text-ink-muted">用户: </span>
                <Link to={`/users/${conv.user_id}`} className="text-cau-green">{conv.user_nickname} (#{conv.user_id})</Link>
              </div>
              <div><span className="text-ink-muted">标题: </span><span className="text-ink-primary">{conv.title}</span></div>
              <div><span className="text-ink-muted">状态: </span>
                <StatusBadge status={conv.status === 'active' ? 'success' : 'muted'} />
              </div>
              <div><span className="text-ink-muted">消息数: </span><span className="text-ink-primary">{conv.message_count}</span></div>
              <div><span className="text-ink-muted">Agent 运行: </span><span className="text-ink-primary">{runs?.length ?? 0} 次</span></div>
              <div><span className="text-ink-muted">创建时间: </span><span className="text-ink-primary">{formatUnixSeconds(conv.created_at)}</span></div>
              <div><span className="text-ink-muted">最后活跃: </span><span className="text-ink-primary">{formatUnixSeconds(conv.last_message_at)}</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── 时间线消息组件 ──────────────────────────────────────────────

interface AiMessageItem {
  message_id: number;
  role: 'user' | 'assistant';
  content_markdown: string;
  status: string;
  retrieved_item_ids: number[];
  error_code: string | null;
  created_at: number;
}

function TimelineMessage({
  message,
  runs,
  expandedRunId,
  convId,
  onToggleRun,
}: {
  message: AiMessageItem;
  runs: AiAgentRunSummary[];
  expandedRunId: number | null;
  convId: number;
  onToggleRun: (id: number | null) => void;
}) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex ${isUser ? 'justify-start' : 'justify-end'}`}>
      <div className="max-w-[75%] min-w-[40%]">
        {/* 消息气泡 */}
        <div className={`rounded-sm px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-wrap ${
          isUser
            ? 'bg-paper-surface border border-border-hairline text-ink-primary'
            : message.status === 'failed'
              ? 'bg-danger-wash border border-danger text-ink-primary'
              : 'bg-cau-green-wash border border-cau-green text-ink-primary'
        }`}>
          <div>{message.content_markdown || (message.status === 'pending' ? '（生成中…）' : '（空内容）')}</div>
          {message.retrieved_item_ids.length > 0 && (
            <div className="mt-1.5 pt-1.5 border-t border-black/10 text-[11px] text-ink-muted">
              检索商品: {message.retrieved_item_ids.join(', ')}
            </div>
          )}
          <div className="mt-1 text-[10px] text-ink-muted text-right">
            {isUser ? '用户' : 'AI'}
            {message.status === 'failed' && ` · 失败(${message.error_code ?? '未知'})`}
            {message.status === 'pending' && ' · 生成中'}
            {' · '}{formatUnixSeconds(message.created_at)}
          </div>
        </div>

        {/* AI 消息内嵌 Agent 运行记录 */}
        {!isUser && runs.length > 0 && (
          <div className="mt-1.5 ml-1 border-l-2 border-cau-green/30 pl-3">
            {runs.map(run => (
              <AgentRunCard
                key={run.run_id}
                run={run}
                expanded={expandedRunId === run.run_id}
                convId={convId}
                onToggle={() => onToggleRun(expandedRunId === run.run_id ? null : run.run_id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Agent 运行卡片 ──────────────────────────────────────────────

function AgentRunCard({
  run,
  expanded,
  convId,
  onToggle,
}: {
  run: AiAgentRunSummary;
  expanded: boolean;
  convId: number;
  onToggle: () => void;
}) {
  const statusVariant =
    run.status === 'completed' ? 'success' :
    run.status === 'failed' ? 'danger' :
    run.status === 'cancelled' ? 'warning' : 'info';

  // 懒加载工具调用详情
  const { data: runDetail, isFetching } = useQuery({
    queryKey: queryKeys.aiAgentRun(convId, run.run_id),
    queryFn: () => getAiAgentRun(convId, run.run_id).then(r => r.data),
    enabled: expanded,
  });

  return (
    <div className="text-[11px]">
      <button
        onClick={onToggle}
        className="w-full text-left flex items-center gap-2 py-1 cursor-pointer hover:opacity-70 group"
      >
        <StatusBadge status={statusVariant} />
        <span className="text-ink-primary font-medium">Run #{run.run_id}</span>
        {run.model_name && <span className="text-ink-muted">{run.model_name}</span>}
        <span className="text-ink-muted">
          · {run.model_call_count} LLM · {run.tool_call_count} tools
        </span>
        {run.stop_reason && (
          <span className="text-ink-muted">· {run.stop_reason}</span>
        )}
        <span className="text-ink-muted ml-auto group-hover:text-cau-green transition-colors">
          {expanded ? '▲' : '▶'}
        </span>
      </button>

      {expanded && (
        <div className="ml-4 mb-2">
          {isFetching ? (
            <p className="text-ink-muted py-1">加载工具调用…</p>
          ) : runDetail?.tool_executions && runDetail.tool_executions.length > 0 ? (
            <div className="flex flex-col gap-1">
              {runDetail.tool_executions.map(t => (
                <ToolCallItem key={t.tool_execution_id} tool={t} />
              ))}
            </div>
          ) : (
            <p className="text-ink-muted py-1">无工具调用记录</p>
          )}
        </div>
      )}
    </div>
  );
}

// ─── 工具调用项 ──────────────────────────────────────────────────

function ToolCallItem({ tool }: { tool: AiToolExecution }) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button
        onClick={() => setOpen(prev => !prev)}
        className="w-full text-left flex items-center gap-1.5 py-0.5 cursor-pointer hover:opacity-70"
      >
        <span className="text-[10px] text-ink-muted">{open ? '▼' : '▶'}</span>
        <span className="text-ink-muted">🔧</span>
        <span className="text-ink-primary">{tool.tool_name}</span>
        {tool.duration_ms !== null && (
          <span className="text-ink-muted">{tool.duration_ms}ms</span>
        )}
      </button>
      {open && (
        <div className="ml-6 mb-1.5 text-[11px] space-y-1.5">
          <div>
            <span className="text-ink-muted">参数:</span>
            <pre className="text-ink-primary bg-paper-bg rounded-sm p-1.5 mt-0.5 overflow-x-auto text-[11px] max-h-32 overflow-y-auto">
              {JSON.stringify(tool.arguments_json, null, 2)}
            </pre>
          </div>
          {tool.result_summary_json && (
            <div>
              <span className="text-ink-muted">结果:</span>
              <pre className="text-ink-primary bg-paper-bg rounded-sm p-1.5 mt-0.5 overflow-x-auto text-[11px] max-h-48 overflow-y-auto">
                {JSON.stringify(tool.result_summary_json as object, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
