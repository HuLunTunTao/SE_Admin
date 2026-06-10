import { useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { NotConnectedPanel } from '@/components/feedback/NotConnected';

export default function WalletListPage() {
  const [keyword, setKeyword] = useState('');
  const [status, setStatus] = useState('');

  return (
    <div>
      <PageHeader title="钱包管理" description="查看和管理模拟钱包" />

      {/* Warning banner */}
      <div className="bg-cau-gold-wash border border-cau-gold rounded-sm px-4 py-2.5 mb-4 text-[13px] text-cau-gold leading-relaxed">
        ⚠ 资金与托管为课程演示模拟系统，所有余额均不代表真实资金。
      </div>

      {/* Filter bar */}
      <div className="flex gap-2 mb-4 items-center">
        <input
          className="h-9 px-3 border border-border-hairline rounded-sm text-[13px] bg-paper-bright focus:outline-none focus:border-cau-green w-48"
          placeholder="搜索用户 ID 或昵称..."
          value={keyword}
          onChange={e => setKeyword(e.target.value)}
        />
        <select
          className="h-9 px-2 border border-border-hairline rounded-sm text-[13px] bg-paper-bright"
          value={status}
          onChange={e => setStatus(e.target.value)}
        >
          <option value="">全部状态</option>
          <option value="normal">正常</option>
          <option value="frozen">冻结</option>
        </select>
      </div>

      {/* Wallet table */}
      <div className="bg-paper-surface border border-border-hairline rounded-sm overflow-hidden mb-4">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="text-ink-muted text-left bg-paper-bg">
              <th className="p-2.5 font-normal">用户 ID</th>
              <th className="p-2.5 font-normal">昵称</th>
              <th className="p-2.5 font-normal text-right">可用余额</th>
              <th className="p-2.5 font-normal text-right">冻结余额</th>
              <th className="p-2.5 font-normal">状态</th>
              <th className="p-2.5 font-normal">更新时间</th>
              <th className="p-2.5 font-normal w-16">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-t border-border-hairline">
              <td colSpan={7} className="p-8 text-center text-ink-muted text-[13px]">功能未接入 — 暂无数据</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4 mb-4 max-md:grid-cols-1">
        {[
          { label: '总模拟余额', value: '—' },
          { label: '总冻结余额', value: '—' },
          { label: '钱包数量', value: '—' },
        ].map(s => (
          <div key={s.label} className="bg-paper-surface border border-border-hairline rounded-sm p-4 flex flex-col gap-1">
            <span className="text-[12px] text-ink-muted">{s.label}</span>
            <span className="text-xl font-bold text-ink-primary font-serif">{s.value}</span>
          </div>
        ))}
      </div>

      <NotConnectedPanel title="钱包管理接口尚未接入" missingApis={['GET /admin/wallets', 'GET /admin/wallets/:user_id']}>
        <p>当前后端未实现管理端钱包列表和详情接口。未来支持：钱包列表、余额查看、冻结/解冻、调额。所有资金数据均为课程演示模拟值。</p>
      </NotConnectedPanel>
    </div>
  );
}
