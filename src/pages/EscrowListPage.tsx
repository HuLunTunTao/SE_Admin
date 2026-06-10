import { useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { NotConnectedPanel } from '@/components/feedback/NotConnected';

export default function EscrowListPage() {
  const [status, setStatus] = useState('');
  const [orderId, setOrderId] = useState('');

  return (
    <div>
      <PageHeader title="托管账户" description="查看模拟托管资金状态" />

      <div className="bg-cau-gold-wash border border-cau-gold rounded-sm px-4 py-2.5 mb-4 text-[13px] text-cau-gold leading-relaxed">
        ⚠ 仅用于课程演示的模拟托管，不代表真实资金。托管资金处置必须依附订单争议裁决，不能直接修改状态。
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-4 items-center">
        <select className="h-9 px-2 border border-border-hairline rounded-sm text-[13px] bg-paper-bright" value={status} onChange={e => setStatus(e.target.value)}>
          <option value="">全部状态</option>
          <option value="held">托管中</option>
          <option value="released">已释放</option>
          <option value="refunded">已退款</option>
          <option value="frozen">已冻结</option>
          <option value="closed">已关闭</option>
        </select>
        <input className="h-9 px-3 border border-border-hairline rounded-sm text-[13px] bg-paper-bright w-36" placeholder="订单 ID" value={orderId} onChange={e => setOrderId(e.target.value)} />
      </div>

      {/* Table */}
      <div className="bg-paper-surface border border-border-hairline rounded-sm overflow-hidden mb-4">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="text-ink-muted text-left bg-paper-bg">
              <th className="p-2.5 font-normal">托管 ID</th>
              <th className="p-2.5 font-normal">订单 ID</th>
              <th className="p-2.5 font-normal">买家</th>
              <th className="p-2.5 font-normal">卖家</th>
              <th className="p-2.5 font-normal text-right">金额</th>
              <th className="p-2.5 font-normal">状态</th>
              <th className="p-2.5 font-normal">创建时间</th>
              <th className="p-2.5 font-normal w-16">操作</th>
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
          { label: '总托管金额', value: '—' },
          { label: '托管中数量', value: '—' },
          { label: '已完成数量', value: '—' },
        ].map(s => (
          <div key={s.label} className="bg-paper-surface border border-border-hairline rounded-sm p-4">
            <span className="text-[12px] text-ink-muted block">{s.label}</span>
            <span className="text-xl font-bold text-ink-primary font-serif">{s.value}</span>
          </div>
        ))}
      </div>

      <NotConnectedPanel title="托管账户管理接口未接入" missingApis={['GET /admin/escrows']}>
        <p>当前后端未实现管理端托管账户接口。未来支持：托管列表、资金链查看、受控释放/退款。释放、退款、关闭均为受控操作，必须依附订单争议裁决。</p>
      </NotConnectedPanel>
    </div>
  );
}
