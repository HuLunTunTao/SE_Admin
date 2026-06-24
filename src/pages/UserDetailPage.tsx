import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getUser, banUser, unbanUser, revokeEmailVerification, listUserPunishments, listUserItems, listUserOrders } from '@/api/admin-api';
import { queryKeys } from '@/api/query-keys';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatusBadge } from '@/components/data-display/StatusBadge';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { useToast } from '@/components/feedback/useToast';
import { formatUnixSeconds, formatPrice } from '@/utils/format';
import type { ApiError } from '@/api/types';

const DURATIONS = [{ value: 1, label: '1 天' }, { value: 7, label: '7 天' }, { value: 30, label: '30 天' }, { value: -1, label: '永久' }];

export default function UserDetailPage() {
  const { userId } = useParams<{ userId: string }>();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [banDialog, setBanDialog] = useState(false);
  const [unbanDialog, setUnbanDialog] = useState(false);
  const [revokeEmailDialog, setRevokeEmailDialog] = useState(false);
  const [duration, setDuration] = useState(7);
  const [tab, setTab] = useState<'punishments' | 'items' | 'orders'>('punishments');

  const { data: user, isLoading, error: userError } = useQuery({ queryKey: queryKeys.user(userId!), queryFn: () => getUser(userId!).then(r => r.data), enabled: !!userId });
  const punishments = useQuery({ queryKey: queryKeys.userPunishments(userId!), queryFn: () => listUserPunishments(userId!, 1, 50).then(r => r.data), enabled: tab === 'punishments' && !!userId });
  const items = useQuery({ queryKey: queryKeys.userItems(userId!, {}), queryFn: () => listUserItems(userId!, { page: 1, page_size: 50 }).then(r => r.data), enabled: tab === 'items' && !!userId });
  const orders = useQuery({ queryKey: queryKeys.userOrders(userId!, {}), queryFn: () => listUserOrders(userId!, { page: 1, page_size: 50 }).then(r => r.data), enabled: tab === 'orders' && !!userId });

  const banMutation = useMutation({ mutationFn: (reason: string) => banUser(userId!, reason, duration), onSuccess: () => { queryClient.invalidateQueries({ queryKey: queryKeys.user(userId!) }); setBanDialog(false); showToast('已封禁', 'success'); }, onError: (err: ApiError) => showToast(err.detail || '操作失败', 'error') });
  const unbanMutation = useMutation({ mutationFn: () => unbanUser(userId!), onSuccess: () => { queryClient.invalidateQueries({ queryKey: queryKeys.user(userId!) }); setUnbanDialog(false); showToast('已解封', 'success'); }, onError: (err: ApiError) => showToast(err.detail || '操作失败', 'error') });
  const revokeEmailMutation = useMutation({ mutationFn: () => revokeEmailVerification(userId!), onSuccess: () => { queryClient.invalidateQueries({ queryKey: queryKeys.user(userId!) }); setRevokeEmailDialog(false); showToast('已撤销邮箱验证（用户需重新登录生效）', 'success'); }, onError: (err: ApiError) => showToast(err.detail || '操作失败', 'error') });

  if (isLoading) return <div className="p-10 text-ink-muted">加载中…</div>;
  if (userError) {
    const err = userError as { detail?: string; message?: string; http_status?: number };
    const msg = err.detail || err.message || JSON.stringify(userError);
    return <div className="p-10 text-danger">加载失败: {msg}</div>;
  }
  if (!user) return <div className="p-10 text-ink-muted">用户不存在</div>;

  const tabBtn = (t: typeof tab, label: string) => (
    <button onClick={() => setTab(t)} className={`px-5 py-2.5 text-sm cursor-pointer border-0 ${tab === t ? 'bg-cau-green-wash text-cau-green font-semibold' : 'bg-transparent text-ink-muted'}`}>{label}</button>
  );

  return (
    <div>
      <PageHeader title={user.nickname} description={`ID: ${user.user_id}`} />
      <div className="grid grid-cols-[2fr_1fr] gap-6 max-lg:grid-cols-1">
        <div>
          <div className="bg-paper-surface border border-border-hairline rounded-sm p-5 mb-4">
            <h3 className="text-[15px] mb-3">基本信息</h3>
            <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
              <div><span className="text-ink-muted">用户 ID:</span> {user.user_id}</div>
              <div><span className="text-ink-muted">状态:</span> <StatusBadge status={user.status} /></div>
              <div><span className="text-ink-muted">Open ID:</span> {user.open_id}</div>
              <div><span className="text-ink-muted">联系方式:</span> {user.contact || '未填写'}</div>
              <div><span className="text-ink-muted">创建时间:</span> {formatUnixSeconds(user.created_at)}</div>
              <div><span className="text-ink-muted">最后登录:</span> {user.last_login_at ? formatUnixSeconds(user.last_login_at) : '无记录'}</div>
            </div>
          </div>
          <div className="bg-paper-surface border border-border-hairline rounded-sm">
            <div className="flex border-b border-border-hairline">
              {tabBtn('punishments', '处罚记录')}{tabBtn('items', '发布商品')}{tabBtn('orders', '相关订单')}
            </div>
            <div className="p-4">
              {tab === 'punishments' && (punishments.data?.list.length ? (
                <table className="w-full text-[13px]"><thead><tr className="text-ink-muted text-left"><th className="p-2">原因</th><th className="p-2">时长</th><th className="p-2">管理员</th><th className="p-2">时间</th></tr></thead><tbody>{punishments.data.list.map(p => <tr key={p.punishment_id}><td className="p-2">{p.reason}</td><td className="p-2">{p.duration === -1 ? '永久' : `${p.duration} 天`}</td><td className="p-2">#{null}</td><td className="p-2">{formatUnixSeconds(p.created_at)}</td></tr>)}</tbody></table>
              ) : <p className="text-sm text-ink-muted">暂无处罚记录</p>)}
              {tab === 'items' && (items.data?.list.length ? items.data.list.map(it => <div key={it.item_id} className="flex justify-between py-2 border-b border-border-hairline"><Link to={`/items/${it.item_id}`} className="text-cau-green">{it.name}</Link><span className="text-ink-muted">{formatPrice(it.price)} · <StatusBadge status={it.status} /></span></div>) : <p className="text-sm text-ink-muted">暂无商品</p>)}
              {tab === 'orders' && (orders.data?.list.length ? orders.data.list.map(o => <div key={o.order_id} className="flex justify-between py-2 border-b border-border-hairline"><Link to={`/orders/${o.order_id}`} className="text-cau-green">#{o.order_id} {o.item_name}</Link><span className="text-ink-muted">{formatPrice(o.price)} · <StatusBadge status={o.status} /></span></div>) : <p className="text-sm text-ink-muted">暂无订单</p>)}
            </div>
          </div>
        </div>
        <div>
          <div className="bg-paper-surface border border-border-hairline rounded-sm p-5 mb-4">
            <h3 className="text-[15px] mb-3">治理操作</h3>
            {user.status === 'active' ? (
              <div className="flex flex-col gap-2">
                <div className="flex gap-2 flex-wrap mb-1">
                  {DURATIONS.map(d => <button key={d.value} onClick={() => setDuration(d.value)} className={`px-2.5 py-1 border rounded-sm text-[13px] cursor-pointer ${duration === d.value ? 'border-danger bg-danger-wash text-danger' : 'border-border-hairline bg-transparent text-ink-secondary'}`}>{d.label}</button>)}
                </div>
                <button onClick={() => setBanDialog(true)} className="h-9 bg-danger text-white rounded-sm text-sm cursor-pointer">封禁用户</button>
              </div>
            ) : <button onClick={() => setUnbanDialog(true)} className="h-9 bg-cau-green text-white rounded-sm text-sm cursor-pointer w-full">解封用户</button>}
            <button onClick={() => setRevokeEmailDialog(true)} className="h-9 mt-2 w-full border border-danger bg-danger-wash text-danger rounded-sm text-sm cursor-pointer">撤销邮箱验证（调试）</button>
          </div>
          <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
            <h3 className="text-[15px] mb-3 text-cau-gold">未接入功能</h3>
            <div className="flex flex-col gap-2">
              <button onClick={() => showToast('当前功能未接入', 'warning')} className="h-8 border border-cau-gold bg-cau-gold-wash text-cau-gold rounded-sm text-[13px] cursor-pointer">编辑用户资料</button>
              <button onClick={() => showToast('当前功能未接入', 'warning')} className="h-8 border border-cau-gold bg-cau-gold-wash text-cau-gold rounded-sm text-[13px] cursor-pointer">查看钱包流水</button>
              <button onClick={() => showToast('当前功能未接入', 'warning')} className="h-8 border border-cau-gold bg-cau-gold-wash text-cau-gold rounded-sm text-[13px] cursor-pointer">调整余额</button>
            </div>
          </div>
        </div>
      </div>
      <ConfirmDialog open={banDialog} title="封禁用户" message={`确认封禁「${user.nickname}」？`} confirmLabel="封禁" danger requireReason reasonLabel="封禁原因" onConfirm={r => banMutation.mutate(r || '')} onCancel={() => setBanDialog(false)} />
      <ConfirmDialog open={unbanDialog} title="解封用户" message={`确认解封「${user.nickname}」？`} confirmLabel="解封" onConfirm={() => unbanMutation.mutate()} onCancel={() => setUnbanDialog(false)} />
      <ConfirmDialog open={revokeEmailDialog} title="撤销邮箱验证" message={`确认撤销「${user.nickname}」的邮箱验证？将清空其邮箱、验证状态及认证申诉记录，用户需重新登录才会降级为未认证。`} confirmLabel="撤销验证" danger onConfirm={() => revokeEmailMutation.mutate()} onCancel={() => setRevokeEmailDialog(false)} />
    </div>
  );
}
