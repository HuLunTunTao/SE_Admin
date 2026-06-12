import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getWallet, adjustWalletBalance, listTransactions } from '@/api/admin-api';
import { queryKeys } from '@/api/query-keys';
import { PageHeader } from '@/components/layout/PageHeader';
import { useToast } from '@/components/feedback/useToast';
import { formatUnixSeconds } from '@/utils/format';
import type { WalletDetail } from '@/api/types';

function fmtBalance(cents: string): string {
  return `¥${cents}`;
}

export default function WalletDetailPage() {
  const { userId } = useParams<{ userId: string }>();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [adjustAmount, setAdjustAmount] = useState('');
  const [adjustReason, setAdjustReason] = useState('');

  /** Ensure amount string has exactly 2 decimal places ("100" → "100.00", "50.5" → "50.50") */
  function formatAmountForApi(raw: string): string {
    const trimmed = raw.trim();
    if (!trimmed) return '';
    const num = Number(trimmed);
    if (!Number.isFinite(num)) return trimmed;
    return num.toFixed(2);
  }

  const handleAmountBlur = () => {
    const formatted = formatAmountForApi(adjustAmount);
    if (formatted) setAdjustAmount(formatted);
  };

  const { data: wallet, isLoading, error } = useQuery({
    queryKey: queryKeys.wallet(userId!),
    queryFn: () => getWallet(userId!).then((r) => r.data),
    enabled: !!userId,
  });

  const { data: txData } = useQuery({
    queryKey: queryKeys.transactions({ user_id: userId!, page: 1, page_size: 5 }),
    queryFn: () =>
      listTransactions({ user_id: userId!, page: 1, page_size: 5 }).then((r) => r.data),
    enabled: !!userId,
  });

  const adjustMutation = useMutation({
    mutationFn: () => {
      const amount = formatAmountForApi(adjustAmount);
      return adjustWalletBalance(userId!, { amount, reason: adjustReason });
    },
    onSuccess: () => {
      showToast('余额调整成功', 'success');
      setAdjustAmount('');
      setAdjustReason('');
      queryClient.invalidateQueries({ queryKey: queryKeys.wallet(userId!) });
      queryClient.invalidateQueries({ queryKey: queryKeys.transactions({ user_id: userId!, page: 1, page_size: 5 }) });
    },
    onError: (err: unknown) => {
      const detail = (err as { detail?: string })?.detail;
      showToast(detail ?? '调整失败，请检查金额格式是否正确（如 100.00）', 'error');
    },
  });

  if (isLoading) {
    return (
      <div>
        <PageHeader title="钱包详情" description="加载中…" />
        <div className="p-8 text-center text-ink-muted text-[13px]">加载中…</div>
      </div>
    );
  }

  if (!wallet && !isLoading) {
    return (
      <div>
        <PageHeader title="钱包详情" description="钱包不存在" />
        <div className="p-8 text-center text-ink-muted text-[13px]">
          该用户钱包不存在。
          <Link to="/finance/wallets" className="text-cau-green ml-2">返回列表</Link>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <PageHeader title="钱包详情" description="加载失败" />
        <div className="p-8 text-center text-ink-red text-[13px]">加载失败</div>
      </div>
    );
  }

  const w = wallet as WalletDetail;

  return (
    <div>
      <PageHeader
        title={`钱包详情 — ${w.nickname} (#${userId})`}
        description="查看和管理用户模拟钱包"
        actions={
          <Link
            to={`/users/${userId}`}
            className="px-3 py-1 border border-border-hairline rounded-sm text-[13px] text-ink-secondary no-underline"
          >
            查看用户 →
          </Link>
        }
      />

      <div className="bg-cau-gold-wash border border-cau-gold rounded-sm px-4 py-2.5 mb-4 text-[13px] text-cau-gold leading-relaxed">
        ⚠ 模拟钱包，所有余额均不代表真实资金。
      </div>

      <div className="grid grid-cols-[2fr_1fr] gap-6 max-lg:grid-cols-1">
        {/* Left: balance display */}
        <div className="space-y-4">
          <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
            <h3 className="font-serif text-[15px] text-ink-primary mb-4">余额信息</h3>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <span className="text-[12px] text-ink-muted block mb-1">可用余额</span>
                <span className="font-serif text-[28px] font-bold text-ink-primary">
                  {fmtBalance(w.available_balance)}
                </span>
              </div>
              <div>
                <span className="text-[12px] text-ink-muted block mb-1">冻结余额</span>
                <span className="font-serif text-[28px] font-bold text-ink-muted">
                  {fmtBalance(w.frozen_balance)}
                </span>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-border-hairline flex gap-6 text-[13px]">
              <span className="text-ink-muted">
                钱包状态:{' '}
                <span className={w.status === 'normal' ? 'text-cau-green' : 'text-cau-red'}>
                  {w.status === 'normal' ? '正常' : '冻结'}
                </span>
              </span>
              <span className="text-ink-muted">创建时间: {formatUnixSeconds(w.created_at)}</span>
              <span className="text-ink-muted">更新时间: {formatUnixSeconds(w.updated_at)}</span>
            </div>
          </div>

          {/* Mini transaction table */}
          <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-serif text-[15px] text-ink-primary">最近流水</h3>
              <Link
                to={`/finance/transactions?user_id=${userId}`}
                className="text-[12px] text-cau-green"
              >
                查看全部 →
              </Link>
            </div>
            <table className="w-full text-[13px]">
              <thead>
                <tr className="text-ink-muted text-left">
                  <th className="p-2 font-normal">流水 ID</th>
                  <th className="p-2 font-normal">类型</th>
                  <th className="p-2 font-normal text-right">金额</th>
                  <th className="p-2 font-normal text-right">变更后余额</th>
                  <th className="p-2 font-normal">时间</th>
                </tr>
              </thead>
              <tbody>
                {txData && txData.list.length > 0 ? (
                  txData.list.map((tx) => (
                    <tr key={tx.transaction_id} className="border-t border-border-hairline">
                      <td className="p-2">{tx.transaction_id}</td>
                      <td className="p-2">
                        <span className="text-[12px] px-1.5 py-0.5 rounded-sm bg-cau-green-wash text-cau-green">
                          {tx.type}
                        </span>
                      </td>
                      <td className={`p-2 text-right font-bold ${tx.type === 'payment_hold' ? 'text-cau-red' : 'text-cau-green'}`}>
                        {tx.type === 'payment_hold' ? '-' : '+'}{fmtBalance(tx.amount)}
                      </td>
                      <td className="p-2 text-right text-ink-muted">{fmtBalance(tx.balance_after)}</td>
                      <td className="p-2 text-ink-muted">{formatUnixSeconds(tx.created_at)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="p-4 text-center text-ink-muted text-[13px]">
                      暂无交易流水
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: actions */}
        <div className="space-y-4">
          {/* Adjust balance */}
          <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
            <h3 className="font-serif text-[15px] text-ink-primary mb-3">调整余额</h3>
            <div className="flex flex-col gap-2 mb-3">
              <input
                className="h-9 px-3 border border-border-hairline rounded-sm text-sm bg-paper-bright focus:outline-none focus:border-cau-green"
                placeholder="调整金额（如 100.00，正数增加）"
                value={adjustAmount}
                onChange={(e) => setAdjustAmount(e.target.value)}
                onBlur={handleAmountBlur}
              />
              <input
                className="h-9 px-3 border border-border-hairline rounded-sm text-sm bg-paper-bright focus:outline-none focus:border-cau-green"
                placeholder="调整原因"
                value={adjustReason}
                onChange={(e) => setAdjustReason(e.target.value)}
              />
            </div>
            {adjustAmount && (
              <p className="text-[12px] text-ink-muted mb-2">
                当前余额: {fmtBalance(w.available_balance)} → 预计:{' '}
                {fmtBalance(
                  (
                    Number(w.available_balance) + Number(adjustAmount || '0')
                  ).toFixed(2),
                )}
              </p>
            )}
            <button
              className="w-full py-2 bg-cau-green text-white rounded-sm text-[13px] font-bold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={!adjustAmount || !adjustReason || adjustMutation.isPending}
              onClick={() => adjustMutation.mutate()}
            >
              {adjustMutation.isPending ? '调整中…' : '确认调整'}
            </button>
          </div>

          {/* Freeze / Unfreeze */}
          <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
            <h3 className="font-serif text-[15px] text-ink-primary mb-3">钱包状态</h3>
            <p className="text-[12px] text-ink-muted">
              当前状态:{' '}
              <span className={w.status === 'normal' ? 'text-cau-green' : 'text-cau-red'}>
                {w.status === 'normal' ? '正常' : '已冻结'}
              </span>
            </p>
            <p className="text-[12px] text-ink-muted mt-2">冻结/解冻功能将在后续版本实现。</p>
          </div>
        </div>
      </div>
    </div>
  );
}
