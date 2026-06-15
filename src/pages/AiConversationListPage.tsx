import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams, Link } from 'react-router-dom';
import { listAiConversations } from '@/api/admin-api';
import { queryKeys } from '@/api/query-keys';
import { DataTable } from '@/components/data-display/DataTable';
import { StatusBadge } from '@/components/data-display/StatusBadge';
import { PageHeader } from '@/components/layout/PageHeader';
import { formatUnixSeconds } from '@/utils/format';
import type { AiConversationListItem } from '@/api/types';
import type { Column } from '@/components/data-display/DataTable';

const STATUS_OPTIONS = [
  { value: '', label: '全部' },
  { value: 'active', label: '活跃' },
  { value: 'deleted', label: '已删除' },
];

export default function AiConversationListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const status = searchParams.get('status') || '';
  const keyword = searchParams.get('keyword') || '';
  const page = Number(searchParams.get('page') || '1');
  const [kw, setKw] = useState(keyword);

  const from = `/evidence/ai-conversations?${searchParams.toString()}`;
  const columns: Column<AiConversationListItem>[] = [
    {
      key: 'id', header: 'ID', render: (r) =>
        <Link to={`/evidence/ai-conversations/${r.conversation_id}?from=${encodeURIComponent(from)}`} className="text-cau-green">
          #{r.conversation_id}
        </Link>,
    },
    {
      key: 'user', header: '用户', render: (r) =>
        <Link to={`/users/${r.user_id}`} className="text-cau-green">
          {r.user_nickname} <span className="text-ink-muted text-[12px]">#{r.user_id}</span>
        </Link>,
    },
    { key: 'title', header: '标题', render: (r) => <span className="text-ink-primary">{r.title}</span> },
    { key: 'messages', header: '消息数', render: (r) => <span className="text-ink-muted">{r.message_count}</span> },
    { key: 'status', header: '状态', render: (r) => <StatusBadge status={r.status === 'active' ? 'success' : 'muted'} /> },
    { key: 'last_active', header: '最后活跃', render: (r) => formatUnixSeconds(r.last_message_at) },
    { key: 'created', header: '创建时间', render: (r) => formatUnixSeconds(r.created_at) },
  ];

  const { data, isLoading, error } = useQuery({
    queryKey: queryKeys.aiConversations({ status, keyword, page, page_size: 20 }),
    queryFn: () => listAiConversations({ status: status || undefined, keyword: keyword || undefined, page, page_size: 20 }).then(r => r.data),
  });

  const updateParams = (updates: Record<string, string>) => {
    const p = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([k, v]) => { if (v) p.set(k, v); else p.delete(k); });
    if (!updates.page) p.set('page', '1');
    setSearchParams(p);
  };

  return (
    <div>
      <PageHeader
        title="AI 对话审计"
        description="查看用户与 AI 的所有对话记录、Agent 运行和工具调用详情。"
      />
      <div className="mb-4">
        <div className="flex flex-wrap gap-1 mb-3">
          {STATUS_OPTIONS.map(opt => (
            <button key={opt.value} onClick={() => updateParams({ status: opt.value })}
              className={`px-3.5 py-1 border rounded-sm text-[13px] cursor-pointer transition-colors ${status === opt.value ? 'bg-cau-green text-white border-cau-green' : 'bg-transparent text-ink-secondary border-border-hairline hover:border-cau-green hover:text-cau-green'}`}>
              {opt.label}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            className="h-9 px-3 border border-border-hairline rounded-sm text-sm bg-paper-bright flex-1 max-w-80 focus:outline-none focus:border-cau-green"
            placeholder="搜索用户昵称或对话标题…"
            value={kw}
            onChange={e => setKw(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && updateParams({ keyword: kw })}
          />
          <button
            className="px-4 h-9 bg-cau-green text-white rounded-sm text-[13px] cursor-pointer"
            onClick={() => updateParams({ keyword: kw })}
          >
            搜索
          </button>
        </div>
      </div>
      <DataTable columns={columns} data={data?.list ?? []} loading={isLoading} error={error instanceof Error ? error.message : undefined} pagination={data?.pagination} onPageChange={p => updateParams({ page: String(p) })} />
    </div>
  );
}
