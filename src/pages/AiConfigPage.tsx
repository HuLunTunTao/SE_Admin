import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PageHeader } from '@/components/layout/PageHeader';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { useToast } from '@/components/feedback/useToast';
import {
  listAiProviders,
  createAiProvider,
  updateAiProvider,
  deleteAiProvider,
  testAiProvider,
  getProviderFeatures,
  setProviderFeature,
} from '@/api/admin-api';
import type { AiProvider, AiProviderTestResult, ApiError } from '@/api/types';

export default function AiConfigPage() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  // ── List ──
  const { data, isLoading } = useQuery({
    queryKey: ['ai-providers'],
    queryFn: () => listAiProviders().then((r) => r.data),
  });
  const providers = data?.list ?? [];

  // 加载功能绑定状态
  useEffect(() => {
    if (providers.length > 0) {
      void loadFeatures(providers.map(p => p.id));
    }
  }, [data]);

  // ── Modal state ──
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formName, setFormName] = useState('');
  const [formApiKey, setFormApiKey] = useState('');
  const [formBaseUrl, setFormBaseUrl] = useState('');
  const [formModelName, setFormModelName] = useState('');
  const [formHasVision, setFormHasVision] = useState(false);
  const [formIsActive, setFormIsActive] = useState(true);
  const [formSupportsTools, setFormSupportsTools] = useState(false);

  // ── Feature bindings state ──
  const [featureStates, setFeatureStates] = useState<Record<number, Record<string, boolean>>>({});

  // Load features for all providers
  const loadFeatures = async (providerIds: number[]) => {
    const states: Record<number, Record<string, boolean>> = {};
    for (const pid of providerIds) {
      try {
        const res = await getProviderFeatures(pid);
        const featureMap: Record<string, boolean> = {};
        for (const f of res.data) {
          featureMap[f.feature] = f.isActive;
        }
        states[pid] = featureMap;
      } catch { states[pid] = {}; }
    }
    setFeatureStates(states);
  };

  // ── Test state ──
  const [testingId, setTestingId] = useState<number | null>(null);
  const [testResults, setTestResults] = useState<Record<number, AiProviderTestResult | string>>({});

  // ── Delete confirm ──
  const [deleteTarget, setDeleteTarget] = useState<AiProvider | null>(null);

  function openCreate() {
    setEditingId(null);
    setFormName('');
    setFormApiKey('');
    setFormBaseUrl('');
    setFormModelName('');
    setFormHasVision(false);
    setFormIsActive(true);
    setModalOpen(true);
  }

  function openEdit(p: AiProvider) {
    setEditingId(p.id);
    setFormName(p.name);
    setFormApiKey('');
    setFormBaseUrl(p.base_url);
    setFormModelName(p.model_name);
    setFormHasVision(p.has_vision);
    setFormIsActive(p.is_active);
    setFormSupportsTools(p.supports_tools ?? false);
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditingId(null);
  }

  // ── Mutations ──
  const createMutation = useMutation({
    mutationFn: () =>
      createAiProvider({
        name: formName,
        api_key: formApiKey,
        base_url: formBaseUrl,
        model_name: formModelName,
        has_vision: formHasVision,
        is_active: formIsActive,
        supports_tools: formSupportsTools,
      }),
    onSuccess: () => {
      showToast('AI 提供商已创建', 'success');
      closeModal();
      queryClient.invalidateQueries({ queryKey: ['ai-providers'] });
    },
    onError: (err: ApiError) => showToast(err.detail || '创建失败', 'error'),
  });

  const updateMutation = useMutation({
    mutationFn: () => {
      const payload: Record<string, unknown> = {
        name: formName,
        base_url: formBaseUrl,
        model_name: formModelName,
        has_vision: formHasVision,
        is_active: formIsActive,
        supports_tools: formSupportsTools,
      };
      if (formApiKey) payload.api_key = formApiKey;
      return updateAiProvider(editingId!, payload as Parameters<typeof updateAiProvider>[1]);
    },
    onSuccess: () => {
      showToast('AI 提供商已更新', 'success');
      closeModal();
      queryClient.invalidateQueries({ queryKey: ['ai-providers'] });
    },
    onError: (err: ApiError) => showToast(err.detail || '更新失败', 'error'),
  });

  const setProviderFeatureMutation = useMutation({
    mutationFn: ({ providerId, feature, isActive }: { providerId: number; feature: string; isActive: boolean }) =>
      setProviderFeature(providerId, feature, isActive, 0),
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteAiProvider(deleteTarget!.id),
    onSuccess: () => {
      showToast('已删除', 'success');
      setDeleteTarget(null);
      queryClient.invalidateQueries({ queryKey: ['ai-providers'] });
    },
    onError: (err: ApiError) => showToast(err.detail || '删除失败', 'error'),
  });

  const testMutation = useMutation({
    mutationFn: (id: number) => testAiProvider(id).then((r) => r.data!),
    onSuccess: (result: AiProviderTestResult, id: number) => {
      setTestResults((prev) => ({ ...prev, [id]: result }));
    },
    onError: (err: ApiError, id: number) => {
      setTestResults((prev) => ({ ...prev, [id]: `测试失败: ${err.detail || err.message}` }));
    },
  });

  async function handleTest(id: number) {
    setTestingId(id);
    setTestResults((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    testMutation.mutate(id);
  }

  // ── Render ──
  const canSave =
    formName.trim().length > 0 &&
    (editingId !== null || formApiKey.trim().length > 0) &&
    formBaseUrl.trim().length > 0 &&
    formModelName.trim().length > 0;

  return (
    <div>
      <PageHeader
        title="AI 配置"
        description="管理 AI 提供商，配置 API Key、模型和视觉能力。"
        actions={
          <button
            className="h-9 px-3 bg-cau-green text-white rounded-sm text-sm cursor-pointer hover:opacity-90"
            onClick={openCreate}
          >
            添加提供商
          </button>
        }
      />

      {/* Provider table */}
      <div className="bg-paper-surface border border-border-hairline rounded-sm overflow-hidden">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="text-ink-muted text-left bg-paper-bg">
              <th className="p-2.5 font-normal">名称</th>
              <th className="p-2.5 font-normal">模型</th>
              <th className="p-2.5 font-normal">Base URL</th>
              <th className="p-2.5 font-normal w-16 text-center">视觉</th>
              <th className="p-2.5 font-normal w-16 text-center">状态</th>
              <th className="p-2.5 font-normal w-12 text-center">工具</th>
              <th className="p-2.5 font-normal text-center">功能绑定</th>
              <th className="p-2.5 font-normal w-16 text-center">操作</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr className="border-t border-border-hairline">
                <td colSpan={8} className="p-4 text-center text-ink-muted">加载中…</td>
              </tr>
            ) : providers.length === 0 ? (
              <tr className="border-t border-border-hairline">
                <td colSpan={8} className="p-4 text-center text-ink-muted">暂无 AI 提供商配置</td>
              </tr>
            ) : (
              providers.map((p) => (
                <>
                  <tr key={p.id} className="border-t border-border-hairline hover:bg-paper-bg">
                    <td className="p-2.5 text-ink-primary font-medium">{p.name}</td>
                    <td className="p-2.5 text-ink-secondary">{p.model_name}</td>
                    <td className="p-2.5 text-ink-muted text-[12px] max-w-[200px] truncate">{p.base_url}</td>
                    <td className="p-2.5 text-center">
                      {p.has_vision ? (
                        <span className="text-cau-green text-[11px]">● 支持</span>
                      ) : (
                        <span className="text-ink-muted text-[11px]">—</span>
                      )}
                    </td>
                    <td className="p-2.5 text-center">
                      {p.is_active ? (
                        <span className="text-cau-green text-[11px]">启用</span>
                      ) : (
                        <span className="text-ink-muted text-[11px]">停用</span>
                      )}
                    </td>
                    <td className="p-2.5 text-center">
                      {p.supports_tools ? (
                        <span className="text-cau-green text-[11px]">●</span>
                      ) : (
                        <span className="text-ink-muted text-[11px]">—</span>
                      )}
                    </td>
                    <td className="p-2.5 text-center">
                      <FeatureToggles providerId={p.id} states={featureStates[p.id] ?? {}} onToggle={async (feature, active) => {
                        try {
                          await setProviderFeatureMutation.mutateAsync({ providerId: p.id, feature, isActive: active });
                          setFeatureStates(prev => ({ ...prev, [p.id]: { ...(prev[p.id] ?? {}), [feature]: active } }));
                          showToast(`${feature === 'user_agent_chat' ? '用户AI聊天' : '标题描述生成'} ${active ? '已启用' : '已停用'}`, 'success');
                        } catch { showToast('操作失败', 'error'); }
                      }} />
                    </td>
                    <td className="p-2.5">
                      <div className="flex gap-1.5 items-center">
                        <button
                          className="text-[11px] text-cau-green cursor-pointer hover:opacity-70 disabled:opacity-40"
                          disabled={testMutation.isPending}
                          onClick={() => handleTest(p.id)}
                        >
                          {testingId === p.id && testMutation.isPending ? '测试中…' : '测试'}
                        </button>
                        <button
                          className="text-[11px] text-ink-muted cursor-pointer hover:text-ink-primary"
                          onClick={() => openEdit(p)}
                        >
                          编辑
                        </button>
                        <button
                          className="text-[11px] text-danger cursor-pointer hover:opacity-70"
                          onClick={() => setDeleteTarget(p)}
                        >
                          删除
                        </button>
                      </div>
                    </td>
                  </tr>
                  {/* Test result row */}
                  {testResults[p.id] !== undefined && (
                    <tr key={`${p.id}-test`} className="border-t border-border-hairline bg-paper-bg">
                      <td colSpan={8} className="p-2.5">
                        {typeof testResults[p.id] === 'string' ? (
                          <span className="text-[12px] text-danger">{testResults[p.id] as string}</span>
                        ) : (
                          <div className="text-[12px] space-y-1">
                            <span className="text-cau-green font-medium">✓ 测试通过</span>
                            <span className="text-ink-muted ml-4">
                              模型: {(testResults[p.id] as AiProviderTestResult).model}
                            </span>
                            <span className="text-ink-muted ml-4">
                              延迟: {(testResults[p.id] as AiProviderTestResult).latency_ms}ms
                            </span>
                            <div className="text-ink-secondary mt-1 italic">
                              "{(testResults[p.id] as AiProviderTestResult).response}"
                            </div>
                          </div>
                        )}
                      </td>
                    </tr>
                  )}
                </>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30" onClick={closeModal}>
          <div
            className="bg-paper-surface rounded-sm w-full max-w-md mx-4 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3 border-b border-border-hairline">
              <h3 className="font-serif text-[16px] text-ink-primary">
                {editingId !== null ? '编辑 AI 提供商' : '添加 AI 提供商'}
              </h3>
              <button
                className="text-ink-muted text-lg leading-none cursor-pointer hover:text-ink-primary"
                onClick={closeModal}
              >
                ×
              </button>
            </div>
            <div className="p-5 flex flex-col gap-3">
              <div>
                <label className="block text-[12px] text-ink-muted mb-1">名称 *</label>
                <input
                  className="w-full h-9 px-3 border border-border-hairline rounded-sm text-sm bg-paper-bright focus:outline-none focus:border-cau-green"
                  placeholder="如 DeepSeek V3"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-[12px] text-ink-muted mb-1">
                  API Key {editingId === null ? '*' : '(留空则不修改)'}
                </label>
                <input
                  className="w-full h-9 px-3 border border-border-hairline rounded-sm text-sm bg-paper-bright focus:outline-none focus:border-cau-green"
                  type="password"
                  placeholder={editingId !== null ? '留空则不修改' : 'sk-...'}
                  value={formApiKey}
                  onChange={(e) => setFormApiKey(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-[12px] text-ink-muted mb-1">Base URL *</label>
                <input
                  className="w-full h-9 px-3 border border-border-hairline rounded-sm text-sm bg-paper-bright focus:outline-none focus:border-cau-green"
                  placeholder="https://api.deepseek.com"
                  value={formBaseUrl}
                  onChange={(e) => setFormBaseUrl(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-[12px] text-ink-muted mb-1">模型名 *</label>
                <input
                  className="w-full h-9 px-3 border border-border-hairline rounded-sm text-sm bg-paper-bright focus:outline-none focus:border-cau-green"
                  placeholder="deepseek-chat"
                  value={formModelName}
                  onChange={(e) => setFormModelName(e.target.value)}
                />
              </div>
              <div className="flex gap-6">
                <label className="flex items-center gap-2 text-[13px] text-ink-primary cursor-pointer">
                  <input
                    type="checkbox"
                    className="accent-cau-green"
                    checked={formHasVision}
                    onChange={(e) => setFormHasVision(e.target.checked)}
                  />
                  支持视觉
                </label>
                <label className="flex items-center gap-2 text-[13px] text-ink-primary cursor-pointer">
                  <input
                    type="checkbox"
                    className="accent-cau-green"
                    checked={formIsActive}
                    onChange={(e) => setFormIsActive(e.target.checked)}
                  />
                  启用
                </label>
                <label className="flex items-center gap-2 text-[13px] text-ink-primary cursor-pointer">
                  <input
                    type="checkbox"
                    className="accent-cau-green"
                    checked={formSupportsTools}
                    onChange={(e) => setFormSupportsTools(e.target.checked)}
                  />
                  支持工具调用
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-2 px-5 py-3 border-t border-border-hairline">
              <button
                className="h-8 px-3 border border-border-hairline rounded-sm text-[13px] text-ink-muted cursor-pointer hover:text-ink-primary"
                onClick={closeModal}
              >
                取消
              </button>
              <button
                className="h-8 px-3 bg-cau-green text-white rounded-sm text-[13px] cursor-pointer hover:opacity-90 disabled:opacity-50"
                disabled={!canSave || createMutation.isPending || updateMutation.isPending}
                onClick={() => (editingId !== null ? updateMutation.mutate() : createMutation.mutate())}
              >
                {createMutation.isPending || updateMutation.isPending ? '保存中…' : '保存'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      <ConfirmDialog
        open={deleteTarget !== null}
        title="删除 AI 提供商"
        message={`确认删除 "${deleteTarget?.name}"？此操作不可逆。`}
        confirmLabel="删除"
        danger
        onConfirm={() => deleteMutation.mutate()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

// ─── 功能绑定开关组件 ────────────────────────────────────────────────

function FeatureToggles({ providerId, states, onToggle }: {
  providerId: number;
  states: Record<string, boolean>;
  onToggle: (feature: string, active: boolean) => void;
}) {
  const features = [
    { key: 'user_agent_chat', label: '问AI聊天' },
    { key: 'item_suggest', label: '标题描述生成' },
  ];
  return (
    <div className="flex flex-col gap-1">
      {features.map(f => (
        <label key={`${providerId}_${f.key}`} className="flex items-center gap-1 text-[11px] cursor-pointer">
          <input
            type="checkbox"
            checked={states[f.key] ?? false}
            onChange={e => onToggle(f.key, e.target.checked)}
            className="cursor-pointer"
          />
          <span className={states[f.key] ? 'text-cau-green' : 'text-ink-muted'}>{f.label}</span>
        </label>
      ))}
    </div>
  );
}
