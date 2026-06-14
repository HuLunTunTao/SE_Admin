import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { PageHeader } from '@/components/layout/PageHeader';
import { useToast } from '@/components/feedback/useToast';
import { testGlmEmbedding } from '@/api/admin-api';
import type { GlmEmbeddingTestResult } from '@/api/types';

const DIMENSION_OPTIONS = [2048, 1024, 512, 256] as const;
const SAMPLE_TEXTS = [
  '你好，今天天气怎么样？',
  'This is a test sentence for embedding.',
  '机器学习是人工智能的一个重要分支。',
  'A vector embedding represents text as a dense numerical vector.',
];

export default function GlmEmbeddingTestPage() {
  const { showToast } = useToast();
  const [text, setText] = useState('');
  const [dimensions, setDimensions] = useState<number | undefined>(1024);
  const [result, setResult] = useState<GlmEmbeddingTestResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);

  const testMutation = useMutation({
    mutationFn: () => testGlmEmbedding(text, dimensions),
    onMutate: () => {
      setError(null);
      setResult(null);
      setLatencyMs(null);
    },
    onSuccess: (res) => {
      setResult(res.data);
      showToast('Embedding 生成成功', 'success');
    },
    onError: (err: unknown) => {
      const msg = err && typeof err === 'object' && 'detail' in err
        ? (err as { detail: string }).detail
        : '请求失败';
      setError(msg);
      showToast(msg, 'error');
    },
  });

  function runTest() {
    if (!text.trim()) {
      showToast('请输入文本', 'warning');
      return;
    }
    const start = performance.now();
    testMutation.mutateAsync().finally(() => {
      setLatencyMs(Math.round(performance.now() - start));
    });
  }

  const previewEmbedding = result?.embedding;
  const previewCount = 10;

  return (
    <div>
      <PageHeader
        title="GLM Embedding 测试"
        description="测试智谱 Embedding API，将文本转换为向量表示"
      />

      <div className="grid grid-cols-2 gap-6 max-lg:grid-cols-1">
        {/* 输入区 */}
        <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
          <h3 className="text-[15px] font-serif mb-3">输入文本</h3>

          <textarea
            className="w-full h-32 px-3 py-2 border border-border-hairline rounded-sm text-[13px] bg-paper-bright focus:outline-none focus:border-cau-green resize-none"
            placeholder="输入要转换为向量的文本..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />

          {/* 示例文本快捷填充 */}
          <div className="mt-2 flex flex-wrap gap-1">
            {SAMPLE_TEXTS.map((sample) => (
              <span
                key={sample}
                className="text-[11px] px-2 py-0.5 bg-paper-bg border border-border-hairline rounded-sm cursor-pointer hover:border-cau-green text-ink-muted"
                onClick={() => setText(sample)}
              >
                {sample.length > 20 ? sample.slice(0, 20) + '…' : sample}
              </span>
            ))}
          </div>

          {/* 维度选择 */}
          <div className="mt-4">
            <label className="text-[13px] text-ink-secondary mb-1 block">输出维度</label>
            <div className="flex gap-2">
              {DIMENSION_OPTIONS.map((d) => (
                <label
                  key={d}
                  className={`text-[13px] px-3 py-1 border rounded-sm cursor-pointer ${
                    dimensions === d
                      ? 'border-cau-green text-cau-green bg-cau-green-wash'
                      : 'border-border-hairline text-ink-muted hover:border-cau-green'
                  }`}
                >
                  <input
                    type="radio"
                    name="dimensions"
                    value={d}
                    checked={dimensions === d}
                    onChange={() => setDimensions(d)}
                    className="sr-only"
                  />
                  {d}
                </label>
              ))}
            </div>
          </div>

          {/* 测试按钮 */}
          <button
            className="mt-4 px-4 py-1.5 bg-cau-green text-white text-[13px] rounded-sm disabled:opacity-50"
            disabled={testMutation.isPending || !text.trim()}
            onClick={runTest}
          >
            {testMutation.isPending ? '请求中…' : '发送测试请求'}
          </button>
        </div>

        {/* 结果区 */}
        <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
          <h3 className="text-[15px] font-serif mb-3">响应结果</h3>

          {testMutation.isPending && (
            <p className="text-[13px] text-ink-muted">正在请求 GLM Embedding API…</p>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-sm p-3">
              <p className="text-[13px] text-red-700 font-medium">请求失败</p>
              <p className="text-[12px] text-red-600 mt-1">{error}</p>
            </div>
          )}

          {result && (
            <div className="space-y-3">
              {/* 摘要 */}
              <div className="grid grid-cols-2 gap-2 text-[13px]">
                <div className="bg-paper-bg px-3 py-2 rounded-sm">
                  <span className="text-ink-muted">维度：</span>
                  <span className="text-ink-primary font-medium">{result.dimensions}</span>
                </div>
                <div className="bg-paper-bg px-3 py-2 rounded-sm">
                  <span className="text-ink-muted">耗时：</span>
                  <span className="text-ink-primary font-medium">{latencyMs ?? '—'} ms</span>
                </div>
                <div className="bg-paper-bg px-3 py-2 rounded-sm">
                  <span className="text-ink-muted">Prompt Tokens：</span>
                  <span className="text-ink-primary font-medium">{result.usage.promptTokens}</span>
                </div>
                <div className="bg-paper-bg px-3 py-2 rounded-sm">
                  <span className="text-ink-muted">Total Tokens：</span>
                  <span className="text-ink-primary font-medium">{result.usage.totalTokens}</span>
                </div>
              </div>

              {/* 向量预览 */}
              {previewEmbedding && (
                <div>
                  <p className="text-[12px] text-ink-muted mb-1">
                    向量预览（前 {Math.min(previewCount, previewEmbedding.length)} / {previewEmbedding.length} 维）
                  </p>
                  <div className="bg-paper-bg border border-border-hairline rounded-sm p-2 max-h-60 overflow-y-auto">
                    <div className="font-mono text-[11px] text-ink-secondary break-all leading-relaxed">
                      [
                      {previewEmbedding.slice(0, previewCount).map((v, i) => (
                        <span key={i}>
                          {v.toFixed(6)}
                          {i < Math.min(previewCount, previewEmbedding.length) - 1 ? ', ' : ''}
                        </span>
                      ))}
                      {previewEmbedding.length > previewCount ? ', …' : ''}
                      ]
                    </div>
                  </div>
                </div>
              )}

              {/* 向量统计 */}
              {previewEmbedding && previewEmbedding.length > 0 && (
                <div className="text-[12px] text-ink-muted space-y-0.5">
                  <p>
                    min: {Math.min(...previewEmbedding).toFixed(6)} / max:{' '}
                    {Math.max(...previewEmbedding).toFixed(6)}
                  </p>
                  <p>
                    mean:{' '}
                    {(previewEmbedding.reduce((a, b) => a + b, 0) / previewEmbedding.length).toFixed(6)}{' '}
                    / norm: {Math.sqrt(previewEmbedding.reduce((a, b) => a + b * b, 0)).toFixed(4)}
                  </p>
                </div>
              )}
            </div>
          )}

          {!result && !error && !testMutation.isPending && (
            <p className="text-[13px] text-ink-muted">输入文本并点击"发送测试请求"查看结果</p>
          )}
        </div>
      </div>
    </div>
  );
}
