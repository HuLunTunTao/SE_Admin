import { useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { NotConnectedPanel } from '@/components/feedback/NotConnected';

const TX_TYPES = ['payment_hold', 'settlement', 'refund', 'admin_adjust'];

export default function TransactionListPage() {
  const [userId, setUserId] = useState('');
  const [orderId, setOrderId] = useState('');
  const [txType, setTxType] = useState('');

  return (
    <div>
      <PageHeader title="钱包流水" description="查看所有模拟钱包交易记录。只读，不可编辑或删除。" />

      <div className="bg-cau-gold-wash border border-cau-gold rounded-sm px-4 py-2.5 mb-4 text-[13px] text-cau-gold leading-relaxed">
        ⚠ 流水记录为模拟数据，仅供课程演示。
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-4 items-center flex-wrap">
        <input className="h-9 px-3 border border-border-hairline rounded-sm text-[13px] bg-paper-bright w-36" placeholder="用户 ID" value={userId} onChange={e => setUserId(e.target.value)} />
        <input className="h-9 px-3 border border-border-hairline rounded-sm text-[13px] bg-paper-bright w-36" placeholder="订单 ID" value={orderId} onChange={e => setOrderId(e.target.value)} />
        <select className="h-9 px-2 border border-border-hairline rounded-sm text-[13px] bg-paper-bright" value={txType} onChange={e => setTxType(e.target.value)}>
          <option value="">全部类型</option>
          {TX_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <input className="h-9 px-2 border border-border-hairline rounded-sm text-[13px] bg-paper-bright w-32" type="date" />
        <span className="text-ink-muted text-[13px]">至</span>
        <input className="h-9 px-2 border border-border-hairline rounded-sm text-[13px] bg-paper-bright w-32" type="date" />
      </div>

      {/* Table */}
      <div className="bg-paper-surface border border-border-hairline rounded-sm overflow-hidden mb-4">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="text-ink-muted text-left bg-paper-bg">
              <th className="p-2.5 font-normal">流水 ID</th>
              <th className="p-2.5 font-normal">用户</th>
              <th className="p-2.5 font-normal">订单</th>
              <th className="p-2.5 font-normal">类型</th>
              <th className="p-2.5 font-normal text-right">金额</th>
              <th className="p-2.5 font-normal text-right">变更后余额</th>
              <th className="p-2.5 font-normal">原因</th>
              <th className="p-2.5 font-normal">时间</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-t border-border-hairline">
              <td colSpan={8} className="p-8 text-center text-ink-muted text-[13px]">功能未接入 — 暂无数据</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4 mb-4 max-md:grid-cols-1">
        {[
          { label: '总流入', value: '—' },
          { label: '总流出', value: '—' },
          { label: '流水笔数', value: '—' },
        ].map(s => (
          <div key={s.label} className="bg-paper-surface border border-border-hairline rounded-sm p-4">
            <span className="text-[12px] text-ink-muted block">{s.label}</span>
            <span className="text-xl font-bold text-ink-primary font-serif">{s.value}</span>
          </div>
        ))}
      </div>

      <NotConnectedPanel title="钱包流水接口未接入" missingApis={['GET /admin/transactions']}>
        <p>当前后端未实现管理端钱包流水列表接口。只读，不可编辑或删除。所有数据为模拟演示值。</p>
      </NotConnectedPanel>
    </div>
  );
}
