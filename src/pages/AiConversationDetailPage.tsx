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

  // ── 对话详情 ──
  const { data: conv } = useQuery({
    queryKey: queryKeys.aiConversation(convId),
    queryFn: () => getAiConversation(convId).then(r => r.data),
    enabled: !Number.isNaN(convId) && convId > 0,
  });

  // ── 消息列表 ──
  const { data: msgData, isLoading: msgsLoading } = useQuery({
    queryKey: queryKeys.aiConversationMessages(convId, { page_size: 100 }),
    queryFn: () => listAiConversationMessages(convId, { page_size: 100 }).then(r => r.data),
    enabled: !Number.isNaN(convId) && convId > 0,
  });
  const messages = msgData?.list ?? [];

  // ── Agent 运行列表 ──
  const { data: runs } = useQuery({
    queryKey: queryKeys.aiAgentRuns(convId),
    queryFn: () => listAiAgentRuns(convId).then(r => r.data),
    enabled: !Number.isNaN(convId) && convId > 0,
  });

  // ── 展开的 run 详情 ──
  const { data: runDetail, isFetching: runDetailLoading } = useQuery({
    queryKey: queryKeys.aiAgentRun(convId, expandedRunId ?? 0),
    queryFn: () => getAiAgentRun(convId, expandedRunId!).then(r => r.data),
    enabled: expandedRunId !== null && !Number.isNaN(convId) && convId > 0,
  });

  const toggleRun = (runId: number) => {
    setExpandedRunId(prev => prev === runId ? null : runId);
  };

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
        {/* ── 左侧：消息时间线 ── */}
        <div>
          <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
            <h3 className="font-serif text-[15px] text-ink-primary mb-4">消息记录</h3>
            {msgsLoading ? (
              <p className="text-ink-muted text-[13px]">加载中…</p>
            ) : messages.length === 0 ? (
              <p className="text-ink-muted text-[13px]">暂无消息</p>
            ) : (
              <div className="flex flex-col gap-3">
                {messages.map(m => (
                  <div key={m.message_id} className={`flex ${m.role === 'user' ? 'justify-start' : 'justify-end'}`}>
                    <div className={`max-w-[75%] rounded-sm px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-wrap ${
                      m.role === 'user'
                        ? 'bg-paper-surface border border-border-hairline text-ink-primary'
                        : m.status === 'failed'
                          ? 'bg-danger-wash border border-danger text-ink-primary'
                          : 'bg-cau-green-wash border border-cau-green text-ink-primary'
                    }`}>
                      <div>{m.content_markdown || (m.status === 'pending' ? '（生成中…）' : '（空内容）')}</div>
                      {m.role === 'assistant' && m.retrieved_item_ids.length > 0 && (
                        <div className="mt-1.5 pt-1.5 border-t border-black/10 text-[11px] text-ink-muted">
                          检索商品: {m.retrieved_item_ids.join(', ')}
                        </div>
                      )}
                      <div className="mt-1 text-[10px] text-ink-muted text-right">
                        {m.role === 'user' ? '用户' : 'AI'}
                        {m.status === 'failed' && ` · 失败(${m.error_code ?? '未知'})`}
                        {m.status === 'pending' && ' · 生成中'}
                        {' · '}{formatUnixSeconds(m.created_at)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── 右侧：元数据面板 ── */}
        <div className="flex flex-col gap-4">
          {/* 对话信息 */}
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
              <div><span className="text-ink-muted">创建时间: </span><span className="text-ink-primary">{formatUnixSeconds(conv.created_at)}</span></div>
              <div><span className="text-ink-muted">最后活跃: </span><span className="text-ink-primary">{formatUnixSeconds(conv.last_message_at)}</span></div>
            </div>
          </div>

          {/* Agent 运行列表 */}
          <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
            <h3 className="font-serif text-[15px] text-ink-primary mb-3">Agent 运行记录</h3>
            {!runs || runs.length === 0 ? (
              <p className="text-ink-muted text-[13px]">暂无运行记录</p>
            ) : (
              <div className="flex flex-col gap-2">
                {runs.map(run => (
                  <div key={run.run_id}>
                    <button
                      onClick={() => toggleRun(run.run_id)}
                      className="w-full text-left bg-paper-bg border border-border-hairline rounded-sm p-3 cursor-pointer hover:border-cau-green transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <StatusBadge status={
                            run.status === 'completed' ? 'success' :
                            run.status === 'failed' ? 'danger' :
                            run.status === 'cancelled' ? 'warning' : 'info'
                          } />
                          <span className="text-[13px] text-ink-primary font-medium">Run #{run.run_id}</span>
                          {run.model_name && <span className="text-[11px] text-ink-muted">{run.model_name}</span>}
                        </div>
                        <span className="text-[10px] text-ink-muted">
                          {run.started_at ? formatUnixSeconds(run.started_at) : '—'}
                        </span>
                      </div>
                      <div className="mt-1.5 flex gap-4 text-[11px] text-ink-muted">
                        <span>LLM 调用: {run.model_call_count}</span>
                        <span>工具调用: {run.tool_call_count}</span>
                        {run.stop_reason && <span>终止原因: {run.stop_reason}</span>}
                      </div>
                    </button>

                    {/* 展开的工具调用详情 */}
                    {expandedRunId === run.run_id && (
                      <div className="mt-1 ml-2 border-l-2 border-cau-green pl-3">
                        {runDetailLoading ? (
                          <p className="text-ink-muted text-[12px] py-2">加载中…</p>
                        ) : runDetail?.tool_executions && runDetail.tool_executions.length > 0 ? (
                          <ToolExecutionList tools={runDetail.tool_executions} />
                        ) : (
                          <p className="text-ink-muted text-[12px] py-2">无工具调用记录</p>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── 工具执行子组件 ────────────────────────────────────────────────

function ToolExecutionList({ tools }: { tools: AiToolExecution[] }) {
  const [expandedToolId, setExpandedToolId] = useState<number | null>(null);

  return (
    <div className="flex flex-col gap-1.5 py-1">
      {tools.map(t => (
        <div key={t.tool_execution_id}>
          <button
            onClick={() => setExpandedToolId(prev => prev === t.tool_execution_id ? null : t.tool_execution_id)}
            className="w-full text-left flex items-center gap-2 py-1 text-[12px] cursor-pointer hover:opacity-70"
          >
            <StatusBadge status={t.status === 'completed' ? 'success' : 'danger'} />
            <span className="text-ink-primary font-medium">{t.tool_name}</span>
            {t.duration_ms !== null && (
              <span className="text-ink-muted">{t.duration_ms}ms</span>
            )}
          </button>
          {expandedToolId === t.tool_execution_id && (
            <div className="ml-6 mt-1 mb-2 text-[11px] space-y-1.5">
              <div>
                <span className="text-ink-muted">参数: </span>
                <pre className="text-ink-primary bg-paper-bg rounded-sm p-1.5 mt-0.5 overflow-x-auto text-[11px]">
                  {JSON.stringify(t.arguments_json, null, 2)}
                </pre>
              </div>
              {t.result_summary_json && (
                <div>
                  <span className="text-ink-muted">结果摘要: </span>
                  <pre className="text-ink-primary bg-paper-bg rounded-sm p-1.5 mt-0.5 overflow-x-auto text-[11px]">
                    {JSON.stringify(t.result_summary_json, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
