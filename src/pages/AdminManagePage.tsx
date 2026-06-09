import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useAdminSession } from '@/auth/useAdminSession';
import { registerAdmin, deleteAdmin, changeAdminPassword } from '@/api/admin-api';
import { PageHeader } from '@/components/layout/PageHeader';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { NotConnectedPanel } from '@/components/feedback/NotConnected';
import { useToast } from '@/components/feedback/useToast';
import type { ApiError } from '@/api/types';

export default function AdminManagePage() {
  const { profile } = useAdminSession();
  const { showToast } = useToast();

  const [newUser, setNewUser] = useState('');
  const [newPass, setNewPass] = useState('');

  const [oldPw, setOldPw] = useState('');
  const [newPw, setNewPw] = useState('');

  const [deleteId, setDeleteId] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  const registerMutation = useMutation({
    mutationFn: () => registerAdmin(newUser, newPass),
    onSuccess: () => { showToast('管理员创建成功', 'success'); setNewUser(''); setNewPass(''); },
    onError: (err: ApiError) => showToast(err.detail || '创建失败', 'error'),
  });

  const changePwMutation = useMutation({
    mutationFn: () => changeAdminPassword(oldPw, newPw),
    onSuccess: () => { showToast('密码修改成功', 'success'); setOldPw(''); setNewPw(''); },
    onError: (err: ApiError) => showToast(err.detail || '修改失败', 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteAdmin(Number(deleteId)),
    onSuccess: () => { showToast('删除成功', 'success'); setDeleteId(''); setDeleteConfirm(false); },
    onError: (err: ApiError) => showToast(err.detail || '删除失败', 'error'),
  });

  return (
    <div>
      <PageHeader title="管理员账号" description="管理管理员账号和权限" />

      <div className="grid grid-cols-2 gap-6 max-lg:grid-cols-1">
        {/* Current admin profile */}
        <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
          <h3 className="text-[15px] mb-4">当前管理员</h3>
          {profile && (
            <div className="text-sm">
              <div><span className="text-ink-muted">用户名:</span> {profile.username}</div>
              <div><span className="text-ink-muted">ID:</span> {profile.admin_id}</div>
              <div><span className="text-ink-muted">创建时间:</span> {new Date(profile.created_at * 1000).toLocaleDateString('zh-CN')}</div>
            </div>
          )}
        </div>

        {/* Change password */}
        <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
          <h3 className="text-[15px] mb-4">修改密码</h3>
          <div className="flex flex-col gap-3">
            <input className="h-9 px-3 border border-border-hairline rounded-sm text-sm bg-paper-bright focus:outline-none focus:border-cau-green" type="password" placeholder="旧密码" value={oldPw} onChange={e => setOldPw(e.target.value)} />
            <input className="h-9 px-3 border border-border-hairline rounded-sm text-sm bg-paper-bright focus:outline-none focus:border-cau-green" type="password" placeholder="新密码（至少 8 位）" value={newPw} onChange={e => setNewPw(e.target.value)} />
            <button className="h-9 bg-cau-green text-white rounded-sm text-sm cursor-pointer hover:opacity-90 disabled:opacity-50" disabled={!oldPw || newPw.length < 8 || changePwMutation.isPending} onClick={() => changePwMutation.mutate()}>{changePwMutation.isPending ? '修改中…' : '修改密码'}</button>
          </div>
        </div>

        {/* Register new admin */}
        <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
          <h3 className="text-[15px] mb-4">新增管理员</h3>
          <div className="flex flex-col gap-3">
            <input className="h-9 px-3 border border-border-hairline rounded-sm text-sm bg-paper-bright focus:outline-none focus:border-cau-green" placeholder="用户名" value={newUser} onChange={e => setNewUser(e.target.value)} />
            <input className="h-9 px-3 border border-border-hairline rounded-sm text-sm bg-paper-bright focus:outline-none focus:border-cau-green" type="password" placeholder="密码（至少 8 位）" value={newPass} onChange={e => setNewPass(e.target.value)} />
            <button className="h-9 bg-cau-green text-white rounded-sm text-sm cursor-pointer hover:opacity-90 disabled:opacity-50" disabled={!newUser || newPass.length < 8 || registerMutation.isPending} onClick={() => registerMutation.mutate()}>{registerMutation.isPending ? '创建中…' : '创建管理员'}</button>
          </div>
        </div>

        {/* Delete admin (danger) */}
        <div className="bg-paper-surface border border-danger-wash rounded-sm p-5">
          <h3 className="text-[15px] mb-4 text-danger">高级操作</h3>
          <div className="flex flex-col gap-3">
            <label className="text-[13px] text-ink-secondary">按 ID 删除管理员（不可逆）</label>
            <input className="h-9 px-3 border border-border-hairline rounded-sm text-sm bg-paper-bright focus:outline-none focus:border-cau-green" placeholder="管理员 ID" value={deleteId} onChange={e => setDeleteId(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); if (deleteId && String(profile?.admin_id) !== deleteId) setDeleteConfirm(true); else if (String(profile?.admin_id) === deleteId) showToast('不能删除当前管理员', 'error'); } }} />
            <button className="h-9 border border-danger bg-transparent text-danger rounded-sm text-sm cursor-pointer hover:bg-danger hover:text-white disabled:opacity-50" disabled={!deleteId || deleteMutation.isPending}
              onClick={() => { if (String(profile?.admin_id) === deleteId) showToast('不能删除当前管理员', 'error'); else setDeleteConfirm(true); }}>{deleteMutation.isPending ? '删除中…' : '删除管理员'}</button>
          </div>
        </div>
      </div>

      {/* Not connected: admin list and RBAC */}
      <div className="mt-6">
        <NotConnectedPanel title="管理员列表和权限分级尚未接入" missingApis={['GET /admin/admins', 'PUT /admin/admins/:id']}>
          <p>当前后端没有管理员列表接口和 RBAC。所有管理员权限相同。未来支持：管理员列表、角色管理、权限矩阵。</p>
        </NotConnectedPanel>
      </div>

      <ConfirmDialog open={deleteConfirm} title="删除管理员" message={`确认删除管理员 #${deleteId}？此操作不可逆。`} confirmLabel="删除" danger onConfirm={() => deleteMutation.mutate()} onCancel={() => setDeleteConfirm(false)} />
    </div>
  );
}
