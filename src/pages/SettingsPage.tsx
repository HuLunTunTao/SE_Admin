import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PageHeader } from '@/components/layout/PageHeader';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { useToast } from '@/components/feedback/useToast';
import {
  listBannedKeywords, createBannedKeyword, deleteBannedKeyword,
  listCategories, createCategory, updateCategory, deleteCategory,
  listReviews, hideReview, restoreReview,
  listRoles, exportLogs,
} from '@/api/admin-api';
import { queryKeys } from '@/api/query-keys';
import { formatUnixSeconds } from '@/utils/format';
import type { ApiError, CategoryItem, ReviewListItem } from '@/api/types';

function CategorySection() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [name, setName] = useState('');
  const [parentId, setParentId] = useState<string>('');
  const [sortOrder, setSortOrder] = useState<string>('0');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CategoryItem | null>(null);

  const { data, isLoading, isError } = useQuery({
    queryKey: queryKeys.adminCategories,
    queryFn: () => listCategories().then((r) => r.data.categories),
  });

  const categories = data ?? [];
  const nameById = new Map(categories.map((c) => [c.category_id, c.name]));

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['admin', 'categories'] });

  const resetForm = () => { setName(''); setParentId(''); setSortOrder('0'); setEditingId(null); };

  const saveMutation = useMutation({
    mutationFn: () => {
      const payload = {
        name: name.trim(),
        parent_id: parentId ? Number(parentId) : null,
        sort_order: Number(sortOrder) || 0,
      };
      return editingId === null
        ? createCategory(payload)
        : updateCategory(editingId, payload);
    },
    onSuccess: () => {
      invalidate();
      showToast(editingId === null ? '分类已创建' : '分类已更新', 'success');
      resetForm();
    },
    onError: (err: ApiError) => showToast(err.message === 'conflict' ? '同名分类已存在' : err.detail || '保存失败', 'warning'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteCategory(id),
    onSuccess: () => { invalidate(); setDeleteTarget(null); showToast('分类已删除', 'success'); },
    onError: (err: ApiError) => showToast(err.message === 'conflict' ? '该分类下仍有商品，无法删除' : err.detail || '删除失败', 'warning'),
  });

  const startEdit = (c: CategoryItem) => {
    setEditingId(c.category_id);
    setName(c.name);
    setParentId(c.parent_id !== null ? String(c.parent_id) : '');
    setSortOrder(String(c.sort_order));
  };

  return (
    <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
      <h3 className="text-[15px] font-serif mb-2">商品分类管理</h3>
      <p className="text-[12px] text-ink-muted mb-3">管理商品分类、子分类和排序。分类下有商品时不可删除。</p>

      {/* Create / edit form */}
      <div className="flex gap-2 mb-3 flex-wrap items-center">
        <input className="h-8 px-3 border border-border-hairline rounded-sm text-[13px] bg-paper-bright w-40" placeholder="分类名称" value={name} onChange={(e) => setName(e.target.value)} />
        <select className="h-8 px-2 border border-border-hairline rounded-sm text-[13px] bg-paper-bright" value={parentId} onChange={(e) => setParentId(e.target.value)}>
          <option value="">无上级（顶级分类）</option>
          {categories.filter((c) => c.category_id !== editingId).map((c) => (
            <option key={c.category_id} value={c.category_id}>{c.name}</option>
          ))}
        </select>
        <input className="h-8 px-2 w-20 border border-border-hairline rounded-sm text-[13px] bg-paper-bright" type="number" placeholder="排序" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} />
        <button
          onClick={() => saveMutation.mutate()}
          disabled={name.trim().length === 0 || saveMutation.isPending}
          className="px-3 py-1 border border-cau-green rounded-sm text-[13px] text-cau-green hover:bg-cau-green-wash disabled:opacity-50"
        >
          {saveMutation.isPending ? '保存中…' : editingId === null ? '添加分类' : '保存修改'}
        </button>
        {editingId !== null && (
          <button onClick={resetForm} className="px-3 py-1 border border-border-hairline rounded-sm text-[13px] hover:bg-paper-bg">取消编辑</button>
        )}
      </div>

      <div className="overflow-hidden rounded-sm border border-border-hairline">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="text-ink-muted text-left bg-paper-bg">
              <th className="p-2 font-normal">分类名称</th>
              <th className="p-2 font-normal">上级分类</th>
              <th className="p-2 font-normal w-16">排序</th>
              <th className="p-2 font-normal w-28">操作</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && <tr className="border-t border-border-hairline"><td colSpan={4} className="p-4 text-center text-ink-muted">加载中…</td></tr>}
            {isError && <tr className="border-t border-border-hairline"><td colSpan={4} className="p-4 text-center text-ink-muted">加载失败，请重试</td></tr>}
            {!isLoading && !isError && categories.length === 0 && <tr className="border-t border-border-hairline"><td colSpan={4} className="p-4 text-center text-ink-muted">暂无分类</td></tr>}
            {!isLoading && !isError && categories.map((c) => (
              <tr key={c.category_id} className="border-t border-border-hairline">
                <td className="p-2 text-ink-secondary">{c.name}</td>
                <td className="p-2 text-ink-muted">{c.parent_id !== null ? (nameById.get(c.parent_id) ?? `#${c.parent_id}`) : '—'}</td>
                <td className="p-2 text-ink-muted">{c.sort_order}</td>
                <td className="p-2">
                  <button onClick={() => startEdit(c)} className="text-cau-gold text-[12px] hover:underline mr-3">编辑</button>
                  <button onClick={() => setDeleteTarget(c)} className="text-danger text-[12px] hover:underline">删除</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="删除分类"
        message={`确认删除分类「${deleteTarget?.name ?? ''}」？分类下若有商品将无法删除。`}
        confirmLabel="删除"
        danger
        onConfirm={() => { if (deleteTarget) deleteMutation.mutate(deleteTarget.category_id); }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

function KeywordsSection() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [keyword, setKeyword] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const { data, isLoading, isError } = useQuery({
    queryKey: queryKeys.bannedKeywords({ keyword: searchTerm || undefined, page, page_size: pageSize }),
    queryFn: () => listBannedKeywords({ keyword: searchTerm || undefined, page, page_size: pageSize }),
  });

  const createMutation = useMutation({
    mutationFn: (kw: string) => createBannedKeyword(kw),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'banned-keywords'] });
      setKeyword('');
      showToast('违禁词已添加', 'success');
    },
    onError: (err: ApiError) => {
      showToast(err.message === 'conflict' ? '违禁词已存在' : '添加失败', 'warning');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteBannedKeyword(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'banned-keywords'] });
      showToast('违禁词已删除', 'success');
    },
    onError: () => showToast('删除失败', 'warning'),
  });

  const handleSearch = () => {
    setSearchTerm(keyword);
    setPage(1);
  };

  const handleAdd = () => {
    const trimmed = keyword.trim();
    if (trimmed.length === 0) {
      showToast('请输入关键词', 'warning');
      return;
    }
    createMutation.mutate(trimmed);
  };

  const handleDelete = (id: number) => {
    deleteMutation.mutate(id);
  };

  const list = data?.data?.list ?? [];
  const pagination = data?.data?.pagination;
  const totalPages = pagination?.total_pages ?? 1;

  return (
    <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
      <h3 className="text-[15px] font-serif mb-2">违禁词管理</h3>
      <p className="text-[12px] text-ink-muted mb-3">管理商品发布/编辑和评价提交中的违禁词列表，命中即拦截。</p>
      <div className="flex gap-2 mb-3">
        <input
          className="h-8 px-3 border border-border-hairline rounded-sm text-[13px] bg-paper-bright focus:outline-none focus:border-cau-green w-56"
          placeholder="搜索关键词..."
          value={keyword}
          onChange={e => setKeyword(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') handleSearch(); }}
        />
        <button onClick={handleSearch} className="px-3 py-1 border border-border-hairline rounded-sm text-[13px] hover:bg-paper-bg">搜索</button>
        <button
          onClick={handleAdd}
          disabled={createMutation.isPending}
          className="px-3 py-1 border border-cau-green rounded-sm text-[13px] text-cau-green hover:bg-cau-green-wash disabled:opacity-50"
        >
          {createMutation.isPending ? '添加中...' : '添加'}
        </button>
      </div>
      <div className="overflow-hidden rounded-sm border border-border-hairline">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="text-ink-muted text-left bg-paper-bg">
              <th className="p-2 font-normal">关键词</th>
              <th className="p-2 font-normal w-44">创建时间</th>
              <th className="p-2 font-normal w-16">操作</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr className="border-t border-border-hairline">
                <td colSpan={3} className="p-4 text-center text-ink-muted text-[13px]">加载中...</td>
              </tr>
            )}
            {isError && (
              <tr className="border-t border-border-hairline">
                <td colSpan={3} className="p-4 text-center text-ink-muted text-[13px]">加载失败，请重试</td>
              </tr>
            )}
            {!isLoading && !isError && list.length === 0 && (
              <tr className="border-t border-border-hairline">
                <td colSpan={3} className="p-4 text-center text-ink-muted text-[13px]">暂无违禁词</td>
              </tr>
            )}
            {!isLoading && !isError && list.map((kw) => (
              <tr key={kw.keyword_id} className="border-t border-border-hairline">
                <td className="p-2 text-ink-secondary">{kw.keyword}</td>
                <td className="p-2 text-ink-muted">{new Date(kw.created_at * 1000).toLocaleString('zh-CN')}</td>
                <td className="p-2">
                  <button
                    onClick={() => handleDelete(kw.keyword_id)}
                    disabled={deleteMutation.isPending}
                    className="text-red-600 text-[12px] hover:underline disabled:opacity-50"
                  >
                    删除
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-3 text-[13px] text-ink-muted">
          <span>共 {pagination?.total ?? 0} 条</span>
          <div className="flex gap-1">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="px-2 py-0.5 border border-border-hairline rounded-sm disabled:opacity-30 hover:bg-paper-bg"
            >
              上一页
            </button>
            <span className="px-2 py-0.5">{page} / {totalPages}</span>
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="px-2 py-0.5 border border-border-hairline rounded-sm disabled:opacity-30 hover:bg-paper-bg"
            >
              下一页
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function RbacSection() {
  const { data, isLoading, isError } = useQuery({
    queryKey: queryKeys.roles,
    queryFn: () => listRoles().then((r) => r.data.roles),
  });

  const roles = data ?? [];
  // 汇总所有权限作为矩阵行
  const allPerms = Array.from(new Set(roles.flatMap((r) => r.permissions))).sort();

  return (
    <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
      <h3 className="text-[15px] font-serif mb-2">权限矩阵</h3>
      <p className="text-[12px] text-ink-muted mb-3">管理员角色与操作级权限(只读)。当前为 RBAC 占位实现，仅 super_admin 单一角色，暂不支持自定义角色。</p>
      {isLoading && <div className="p-4 text-center text-ink-muted text-[13px]">加载中…</div>}
      {isError && <div className="p-4 text-center text-ink-muted text-[13px]">加载失败，请重试</div>}
      {!isLoading && !isError && (
        <div className="overflow-hidden rounded-sm border border-border-hairline">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="text-ink-muted text-left bg-paper-bg">
                <th className="p-2 font-normal">权限</th>
                {roles.map((r) => (
                  <th key={r.role_id} className="p-2 font-normal text-center">{r.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {allPerms.length === 0 && (
                <tr className="border-t border-border-hairline"><td colSpan={roles.length + 1} className="p-4 text-center text-ink-muted">暂无权限定义</td></tr>
              )}
              {allPerms.map((perm) => (
                <tr key={perm} className="border-t border-border-hairline">
                  <td className="p-2 text-ink-secondary font-mono text-[12px]">{perm}</td>
                  {roles.map((r) => (
                    <td key={r.role_id} className="p-2 text-center text-[14px]">
                      {r.permissions.includes(perm) ? <span className="text-cau-gold">●</span> : <span className="text-ink-muted">—</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function AuditExportSection() {
  const { showToast } = useToast();
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [format, setFormat] = useState<'csv' | 'json'>('csv');

  const exportMutation = useMutation({
    mutationFn: () => {
      const startTs = Math.floor(new Date(`${startDate}T00:00:00`).getTime() / 1000);
      const endTs = Math.floor(new Date(`${endDate}T23:59:59`).getTime() / 1000);
      return exportLogs({ start_time: startTs, end_time: endTs, format });
    },
    onSuccess: (count) => showToast(`已导出 ${count} 条操作日志`, 'success'),
    onError: (err: ApiError) => showToast(err.detail || '导出失败', 'error'),
  });

  const canExport = startDate !== '' && endDate !== '' && startDate <= endDate;

  return (
    <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
      <h3 className="text-[15px] font-serif mb-2">审计日志导出</h3>
      <p className="text-[12px] text-ink-muted mb-3">按时间范围导出操作日志(最多 10000 条)。CSV 适合表格查看，JSON 适合程序处理。</p>

      <div className="flex items-center gap-2 mb-2 flex-wrap">
        <input className="h-8 px-2 border border-border-hairline rounded-sm text-[13px] bg-paper-bright" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        <span className="text-ink-muted text-[13px]">至</span>
        <input className="h-8 px-2 border border-border-hairline rounded-sm text-[13px] bg-paper-bright" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        <select className="h-8 px-2 border border-border-hairline rounded-sm text-[13px] bg-paper-bright" value={format} onChange={(e) => setFormat(e.target.value as 'csv' | 'json')}>
          <option value="csv">CSV</option>
          <option value="json">JSON</option>
        </select>
        <button
          onClick={() => exportMutation.mutate()}
          disabled={!canExport || exportMutation.isPending}
          className="px-3 py-1 border border-cau-green rounded-sm text-[13px] text-cau-green hover:bg-cau-green-wash disabled:opacity-50"
        >
          {exportMutation.isPending ? '导出中…' : '导出'}
        </button>
      </div>
      {startDate !== '' && endDate !== '' && startDate > endDate && (
        <span className="text-[12px] text-danger">开始日期不能晚于结束日期</span>
      )}
    </div>
  );
}

function ReviewGovernanceSection() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('');
  const [keywordInput, setKeywordInput] = useState('');
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [hideTarget, setHideTarget] = useState<ReviewListItem | null>(null);

  const filters = {
    status: statusFilter || undefined,
    keyword: keyword || undefined,
    page,
    page_size: pageSize,
  };

  const { data, isLoading, isError } = useQuery({
    queryKey: queryKeys.adminReviews(filters),
    queryFn: () => listReviews(filters).then((r) => r.data),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['admin', 'reviews'] });

  const hideMutation = useMutation({
    mutationFn: ({ id, reason }: { id: number; reason?: string }) => hideReview(id, reason),
    onSuccess: () => { invalidate(); setHideTarget(null); showToast('评价已隐藏', 'success'); },
    onError: (err: ApiError) => showToast(err.message === 'conflict' ? '该评价已隐藏' : err.detail || '操作失败', 'warning'),
  });

  const restoreMutation = useMutation({
    mutationFn: (id: number) => restoreReview(id),
    onSuccess: () => { invalidate(); showToast('评价已恢复', 'success'); },
    onError: (err: ApiError) => showToast(err.message === 'conflict' ? '该评价未隐藏' : err.detail || '操作失败', 'warning'),
  });

  const list = data?.list ?? [];
  const total = data?.pagination?.total ?? 0;
  const totalPages = data?.pagination?.total_pages ?? 1;

  return (
    <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
      <h3 className="text-[15px] font-serif mb-2">评价治理</h3>
      <p className="text-[12px] text-ink-muted mb-3">管理用户评价，隐藏违规评价。评价治理不作为惩罚依据。</p>

      <div className="flex gap-2 mb-3 flex-wrap">
        <select className="h-8 px-2 border border-border-hairline rounded-sm text-[13px] bg-paper-bright" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
          <option value="">全部状态</option>
          <option value="normal">正常</option>
          <option value="hidden">已隐藏</option>
        </select>
        <input
          className="h-8 px-3 border border-border-hairline rounded-sm text-[13px] bg-paper-bright w-48"
          placeholder="搜索内容/用户…"
          value={keywordInput}
          onChange={(e) => setKeywordInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { setKeyword(keywordInput.trim()); setPage(1); } }}
        />
        <button onClick={() => { setKeyword(keywordInput.trim()); setPage(1); }} className="px-3 py-1 border border-border-hairline rounded-sm text-[13px] hover:bg-paper-bg">搜索</button>
      </div>

      <div className="overflow-hidden rounded-sm border border-border-hairline">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="text-ink-muted text-left bg-paper-bg">
              <th className="p-2 font-normal">商品</th>
              <th className="p-2 font-normal">用户</th>
              <th className="p-2 font-normal w-16">评分</th>
              <th className="p-2 font-normal">内容</th>
              <th className="p-2 font-normal w-28">时间</th>
              <th className="p-2 font-normal w-20">操作</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && <tr className="border-t border-border-hairline"><td colSpan={6} className="p-4 text-center text-ink-muted">加载中…</td></tr>}
            {isError && <tr className="border-t border-border-hairline"><td colSpan={6} className="p-4 text-center text-ink-muted">加载失败，请重试</td></tr>}
            {!isLoading && !isError && list.length === 0 && <tr className="border-t border-border-hairline"><td colSpan={6} className="p-4 text-center text-ink-muted">暂无评价</td></tr>}
            {!isLoading && !isError && list.map((rv) => (
              <tr key={rv.review_id} className={`border-t border-border-hairline ${rv.hidden ? 'opacity-60' : ''}`}>
                <td className="p-2 text-ink-secondary">
                  <Link to={`/items/${rv.item_id}`} className="text-cau-green">{rv.item_name || `#${rv.item_id}`}</Link>
                </td>
                <td className="p-2 text-ink-muted">
                  <Link to={`/users/${rv.reviewer_id}`} className="text-cau-green">{rv.reviewer_nickname || `#${rv.reviewer_id}`}</Link>
                </td>
                <td className="p-2 text-ink-muted" title={`描述 ${rv.description_score} / 沟通 ${rv.communication_score} / 履约 ${rv.fulfillment_score}`}>
                  {rv.description_score}/{rv.communication_score}/{rv.fulfillment_score}
                </td>
                <td className="p-2 text-ink-secondary max-w-[220px] break-words">
                  {rv.content || <span className="text-ink-muted">（无文字）</span>}
                  {rv.hidden && <span className="ml-2 text-[11px] text-cau-gold">已隐藏</span>}
                </td>
                <td className="p-2 text-ink-muted">{formatUnixSeconds(rv.created_at)}</td>
                <td className="p-2">
                  {rv.hidden ? (
                    <button className="text-cau-green text-[12px] hover:underline disabled:opacity-50" disabled={restoreMutation.isPending} onClick={() => restoreMutation.mutate(rv.review_id)}>恢复</button>
                  ) : (
                    <button className="text-danger text-[12px] hover:underline" onClick={() => setHideTarget(rv)}>隐藏</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-3 text-[13px] text-ink-muted">
          <span>共 {total} 条</span>
          <div className="flex gap-1">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1} className="px-2 py-0.5 border border-border-hairline rounded-sm disabled:opacity-30 hover:bg-paper-bg">上一页</button>
            <span className="px-2 py-0.5">{page} / {totalPages}</span>
            <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages} className="px-2 py-0.5 border border-border-hairline rounded-sm disabled:opacity-30 hover:bg-paper-bg">下一页</button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={hideTarget !== null}
        title="隐藏评价"
        message={`确认隐藏该评价？隐藏后用户端不再展示，可随后恢复。`}
        confirmLabel="隐藏"
        danger
        requireReason
        reasonLabel="隐藏原因"
        onConfirm={(reason) => { if (hideTarget) hideMutation.mutate({ id: hideTarget.review_id, reason }); }}
        onCancel={() => setHideTarget(null)}
      />
    </div>
  );
}

function AiConfigCard() {
  return (
    <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
      <h3 className="text-[15px] font-serif mb-2">AI 配置</h3>
      <p className="text-[12px] text-ink-muted mb-3">管理 AI 提供商，配置 API Key、模型和视觉能力，测试连通性。</p>
      <Link
        to="/settings/ai-configs"
        className="inline-block px-3 py-1 border border-cau-green rounded-sm text-[13px] text-cau-green no-underline hover:bg-cau-green-wash"
      >
        管理 AI 提供商 →
      </Link>
    </div>
  );
}

function GlmEmbeddingCard() {
  return (
    <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
      <h3 className="text-[15px] font-serif mb-2">GLM Embedding 测试</h3>
      <p className="text-[12px] text-ink-muted mb-3">测试智谱 Embedding API，输入文本获取向量表示。</p>
      <Link
        to="/settings/glm-embedding"
        className="inline-block px-3 py-1 border border-cau-green rounded-sm text-[13px] text-cau-green no-underline hover:bg-cau-green-wash"
      >
        Embedding 测试 →
      </Link>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <div>
      <PageHeader title="系统设置"
        actions={<Link to="/settings/diagnostics" className="px-3 py-1 border border-cau-green rounded-sm text-[13px] text-cau-green no-underline hover:bg-cau-green-wash">系统诊断 →</Link>} />

      <div className="grid grid-cols-2 gap-6 max-lg:grid-cols-1">
        <AiConfigCard />
        <GlmEmbeddingCard />
        <CategorySection />
        <KeywordsSection />
        <RbacSection />
        <AuditExportSection />
        <ReviewGovernanceSection />
      </div>
    </div>
  );
}
