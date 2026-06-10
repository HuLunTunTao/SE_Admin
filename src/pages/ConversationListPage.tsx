import { useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { NotConnectedPanel } from '@/components/feedback/NotConnected';

export default function ConversationListPage() {
  const [orderId, setOrderId] = useState('');
  const [userId, setUserId] = useState('');
  const [status, setStatus] = useState('');

  return (
    <div>
      <PageHeader title="争议取证" description="查看争议订单的授权会话记录" />

      {/* Security notice */}
      <div className="bg-info-wash border border-info rounded-sm px-4 py-2.5 mb-4 text-[13px] text-info leading-relaxed">
        ⚠ 查看消息必须写审计日志。普通管理员不能随意浏览全站私聊。仅在订单争议授权范围内可进入。
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-4 items-center">
        <input className="h-9 px-3 border border-border-hairline rounded-sm text-[13px] bg-paper-bright w-36" placeholder="订单 ID" value={orderId} onChange={e => setOrderId(e.target.value)} />
        <input className="h-9 px-3 border border-border-hairline rounded-sm text-[13px] bg-paper-bright w-36" placeholder="用户 ID" value={userId} onChange={e => setUserId(e.target.value)} />
        <select className="h-9 px-2 border border-border-hairline rounded-sm text-[13px] bg-paper-bright" value={status} onChange={e => setStatus(e.target.value)}>
          <option value="">全部状态</option>
          <option value="active">正常</option>
          <option value="restricted">已限制</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-paper-surface border border-border-hairline rounded-sm overflow-hidden mb-4">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="text-ink-muted text-left bg-paper-bg">
              <th className="p-2.5 font-normal">会话 ID</th>
              <th className="p-2.5 font-normal">关联订单</th>
              <th className="p-2.5 font-normal">参与者</th>
              <th className="p-2.5 font-normal text-right">消息数</th>
              <th className="p-2.5 font-normal">状态</th>
              <th className="p-2.5 font-normal">创建时间</th>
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

      <NotConnectedPanel title="会话取证接口未接入" missingApis={['GET /admin/conversations', 'GET /admin/conversations/:id/messages']}>
        <p>当前后端未实现管理端会话和消息接口。仅在订单争议授权场景下可查看会话。普通管理员不能随意浏览全站私聊。查看消息需写审计日志。</p>
      </NotConnectedPanel>
    </div>
  );
}
