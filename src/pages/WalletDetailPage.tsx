import { useParams, Link } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { NotConnectedPanel, NotConnectedAction } from '@/components/feedback/NotConnected';
import { useToast } from '@/components/feedback/useToast';

export default function WalletDetailPage() {
  const { userId } = useParams<{ userId: string }>();
  const { showToast } = useToast();

  return (
    <div>
      <PageHeader
        title={`钱包详情 — 用户 #${userId}`}
        description="查看和管理用户模拟钱包"
        actions={
          <Link to={`/users/${userId}`} className="px-3 py-1 border border-border-hairline rounded-sm text-[13px] text-ink-secondary no-underline">
            查看用户 →
          </Link>
        }
      />

      {/* Warning banner */}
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
                <span className="font-serif text-[28px] font-bold text-ink-primary">—</span>
              </div>
              <div>
                <span className="text-[12px] text-ink-muted block mb-1">冻结余额</span>
                <span className="font-serif text-[28px] font-bold text-ink-muted">—</span>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-border-hairline flex gap-6 text-[13px]">
              <span className="text-ink-muted">钱包状态: <span className="text-cau-gold">—</span></span>
              <span className="text-ink-muted">创建时间: —</span>
              <span className="text-ink-muted">更新时间: —</span>
            </div>
          </div>

          {/* Mini transaction table */}
          <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
            <h3 className="font-serif text-[15px] text-ink-primary mb-3">最近流水</h3>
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
                <tr>
                  <td colSpan={5} className="p-4 text-center text-ink-muted text-[13px]">功能未接入 — 暂无数据</td>
                </tr>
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
              <input className="h-9 px-3 border border-border-hairline rounded-sm text-sm bg-paper-bright focus:outline-none focus:border-cau-green" type="number" placeholder="调整金额（正数增加，负数减少）" />
              <input className="h-9 px-3 border border-border-hairline rounded-sm text-sm bg-paper-bright focus:outline-none focus:border-cau-green" placeholder="调整原因" />
            </div>
            <p className="text-[12px] text-ink-muted mb-2">
              当前余额: — → 预计: —
            </p>
            <div onClick={() => showToast('当前功能未接入', 'warning')}>
              <NotConnectedAction label="确认调整" />
            </div>
          </div>

          {/* Freeze / Unfreeze */}
          <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
            <h3 className="font-serif text-[15px] text-ink-primary mb-3">钱包状态</h3>
            <div className="flex flex-col gap-2">
              <div onClick={() => showToast('当前功能未接入', 'warning')}>
                <NotConnectedAction label="冻结钱包" />
              </div>
              <div onClick={() => showToast('当前功能未接入', 'warning')}>
                <NotConnectedAction label="解冻钱包" />
              </div>
            </div>
            <p className="text-[12px] text-ink-muted mt-2">冻结后用户将无法付款和结算。</p>
          </div>
        </div>
      </div>

      <div className="mt-4">
        <NotConnectedPanel title="钱包详情接口未接入" missingApis={['GET /admin/wallets/:user_id', 'POST /admin/wallets/:user_id/adjust']}>
          <p>当前后端未实现管理端钱包详情和调额接口。以上表单为规划态，提交不发起请求、不修改缓存。</p>
        </NotConnectedPanel>
      </div>
    </div>
  );
}
