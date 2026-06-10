import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useAdminSession } from '@/auth/useAdminSession';
import { registerAdmin, deleteAdmin, changeAdminPassword } from '@/api/admin-api';
import { PageHeader } from '@/components/layout/PageHeader';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { NotConnectedPanel } from '@/components/feedback/NotConnected';
import { useToast } from '@/components/feedback/useToast';
import { formatUnixSeconds } from '@/utils/format';
import type { ApiError } from '@/api/types';

export default function AdminManagePage() {
  const { profile } = useAdminSession();
  const { showToast } = useToast();

  // Change password form
  const [oldPw, setOldPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');

  // Register admin form
  const [newUser, setNewUser] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmNewPass, setConfirmNewPass] = useState('');

  // Delete admin
  const [deleteId, setDeleteId] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  const changePwMutation = useMutation({
    mutationFn: () => changeAdminPassword(oldPw, newPw),
    onSuccess: () => { showToast('密码修改成功', 'success'); setOldPw(''); setNewPw(''); setConfirmPw(''); },
    onError: (err: ApiError) => showToast(err.detail || '修改失败', 'error'),
  });

  const registerMutation = useMutation({
    mutationFn: () => registerAdmin(newUser, newPass),
    onSuccess: () => { showToast('管理员创建成功', 'success'); setNewUser(''); setNewPass(''); setConfirmNewPass(''); },
    onError: (err: ApiError) => showToast(err.detail || '创建失败', 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteAdmin(Number(deleteId)),
    onSuccess: () => { showToast('删除成功', 'success'); setDeleteId(''); setDeleteConfirm(false); },
    onError: (err: ApiError) => showToast(err.detail || '删除失败', 'error'),
  });

  const pwMismatch = newPw !== confirmPw;
  const registerPwMismatch = newPass !== confirmNewPass;

  return (
    <div>
      <PageHeader title="管理员账号" description="管理管理员账号和权限" />

      {/* Section 1: Current admin profile */}
      <div className="mb-6">
        <h2 className="font-serif text-lg text-ink-primary mb-3">当前管理员</h2>
        <div className="bg-paper-surface border border-border-hairline rounded-sm p-5 max-w-lg">
          {profile ? (
            <div className="text-sm space-y-2">
              <div className="flex gap-4">
                <span className="text-ink-muted w-16">用户名</span>
                <span className="text-ink-primary font-medium">{profile.username}</span>
              </div>
              <div className="flex gap-4">
                <span className="text-ink-muted w-16">ID</span>
                <span className="text-ink-secondary">#{profile.admin_id}</span>
              </div>
              <div className="flex gap-4">
                <span className="text-ink-muted w-16">创建时间</span>
                <span className="text-ink-secondary">{formatUnixSeconds(profile.created_at)}</span>
              </div>
              {profile.last_login_at && (
                <div className="flex gap-4">
                  <span className="text-ink-muted w-16">最后登录</span>
                  <span className="text-ink-secondary">{formatUnixSeconds(profile.last_login_at)}</span>
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm text-ink-muted">未加载管理员信息</p>
          )}
        </div>
      </div>

      {/* Section 2: Account management */}
      <div className="mb-6">
        <h2 className="font-serif text-lg text-ink-primary mb-3">账号管理</h2>
        <div className="grid grid-cols-2 gap-6 max-lg:grid-cols-1">
          {/* Change password */}
          <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
            <h3 className="text-[15px] font-serif mb-4">修改密码</h3>
            <div className="flex flex-col gap-3">
              <input className="h-9 px-3 border border-border-hairline rounded-sm text-sm bg-paper-bright focus:outline-none focus:border-cau-green" type="password" placeholder="旧密码" value={oldPw} onChange={e => setOldPw(e.target.value)} />
              <input className="h-9 px-3 border border-border-hairline rounded-sm text-sm bg-paper-bright focus:outline-none focus:border-cau-green" type="password" placeholder="新密码（至少 8 位）" value={newPw} onChange={e => setNewPw(e.target.value)} />
              <input className={`h-9 px-3 border rounded-sm text-sm bg-paper-bright focus:outline-none ${pwMismatch && confirmPw ? 'border-danger' : 'border-border-hairline focus:border-cau-green'}`} type="password" placeholder="确认新密码" value={confirmPw} onChange={e => setConfirmPw(e.target.value)} />
              {pwMismatch && confirmPw && <span className="text-[12px] text-danger">两次输入的密码不一致</span>}
              <button className="h-9 bg-cau-green text-white rounded-sm text-sm cursor-pointer hover:opacity-90 disabled:opacity-50" disabled={!oldPw || newPw.length < 8 || pwMismatch || changePwMutation.isPending} onClick={() => changePwMutation.mutate()}>{changePwMutation.isPending ? '修改中…' : '修改密码'}</button>
            </div>
          </div>

          {/* Register new admin */}
          <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
            <h3 className="text-[15px] font-serif mb-4">新增管理员</h3>
            <div className="flex flex-col gap-3">
              <input className="h-9 px-3 border border-border-hairline rounded-sm text-sm bg-paper-bright focus:outline-none focus:border-cau-green" placeholder="用户名" value={newUser} onChange={e => setNewUser(e.target.value)} />
              <input className="h-9 px-3 border border-border-hairline rounded-sm text-sm bg-paper-bright focus:outline-none focus:border-cau-green" type="password" placeholder="密码（至少 8 位）" value={newPass} onChange={e => setNewPass(e.target.value)} />
              <input className={`h-9 px-3 border rounded-sm text-sm bg-paper-bright focus:outline-none ${registerPwMismatch && confirmNewPass ? 'border-danger' : 'border-border-hairline focus:border-cau-green'}`} type="password" placeholder="确认密码" value={confirmNewPass} onChange={e => setConfirmNewPass(e.target.value)} />
              {registerPwMismatch && confirmNewPass && <span className="text-[12px] text-danger">两次输入的密码不一致</span>}
              <button className="h-9 bg-cau-green text-white rounded-sm text-sm cursor-pointer hover:opacity-90 disabled:opacity-50" disabled={!newUser || newPass.length < 8 || registerPwMismatch || registerMutation.isPending} onClick={() => registerMutation.mutate()}>{registerMutation.isPending ? '创建中…' : '创建管理员'}</button>
            </div>
          </div>
        </div>
      </div>

      {/* Section 3: Danger zone */}
      <div className="mb-6">
        <h2 className="font-serif text-lg text-ink-primary mb-3">高级操作</h2>
        <div className="bg-paper-surface border border-danger-wash rounded-sm p-5 max-w-lg">
          <h3 className="text-[15px] font-serif mb-1 text-danger">按 ID 删除管理员</h3>
          <p className="text-[12px] text-ink-muted mb-3">此操作不可逆。被删除的管理员将失去所有权限，操作会被记录到审计日志。</p>
          <div className="flex gap-2">
            <input className="flex-1 h-9 px-3 border border-border-hairline rounded-sm text-sm bg-paper-bright focus:outline-none focus:border-cau-green" placeholder="管理员 ID" value={deleteId}
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); if (deleteId && String(profile?.admin_id) !== deleteId) setDeleteConfirm(true); else if (String(profile?.admin_id) === deleteId) showToast('不能删除当前管理员', 'error'); } }} />
            <button className="h-9 px-4 border border-danger bg-transparent text-danger rounded-sm text-sm cursor-pointer hover:bg-danger hover:text-white disabled:opacity-50"
              disabled={!deleteId || deleteMutation.isPending}
              onClick={() => { if (String(profile?.admin_id) === deleteId) showToast('不能删除当前管理员', 'error'); else setDeleteConfirm(true); }}>{deleteMutation.isPending ? '删除中…' : '删除'}</button>
          </div>
        </div>
      </div>

      {/* Section 4: Planned features */}
      <div className="mb-6">
        <h2 className="font-serif text-lg text-ink-primary mb-3">规划能力</h2>

        {/* Admin list — planned */}
        <div className="mb-4">
          <h3 className="text-[15px] font-serif text-ink-primary mb-2">管理员列表</h3>
          <div className="bg-paper-surface border border-border-hairline rounded-sm overflow-hidden">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="text-ink-muted text-left bg-paper-bg">
                  <th className="p-2.5 font-normal">ID</th>
                  <th className="p-2.5 font-normal">用户名</th>
                  <th className="p-2.5 font-normal">创建时间</th>
                  <th className="p-2.5 font-normal">最后登录</th>
                  <th className="p-2.5 font-normal">操作</th>
                </tr>
              </thead>
              <tbody>
                {profile ? (
                  <tr className="border-t border-border-hairline">
                    <td className="p-2.5 text-ink-secondary">#{profile.admin_id}</td>
                    <td className="p-2.5 text-ink-primary">{profile.username}</td>
                    <td className="p-2.5 text-ink-muted">{formatUnixSeconds(profile.created_at)}</td>
                    <td className="p-2.5 text-ink-muted">{profile.last_login_at ? formatUnixSeconds(profile.last_login_at) : '—'}</td>
                    <td className="p-2.5"><span className="text-cau-gold text-[12px]">仅当前</span></td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
          <div className="mt-2">
            <NotConnectedPanel title="管理员列表和权限分级尚未接入" missingApis={['GET /admin/admins', 'PUT /admin/admins/:id']}>
              <p>当前后端没有管理员列表接口。只能看到当前登录的管理员。未来支持：完整管理员列表、按 ID 查询、编辑管理员属性。</p>
            </NotConnectedPanel>
          </div>
        </div>

        {/* RBAC — planned */}
        <div>
          <h3 className="text-[15px] font-serif text-ink-primary mb-2">权限矩阵</h3>
          <div className="bg-paper-surface border border-border-hairline rounded-sm overflow-hidden">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="text-ink-muted text-left bg-paper-bg">
                  <th className="p-2.5 font-normal">操作域</th>
                  <th className="p-2.5 font-normal text-center">super_admin</th>
                  <th className="p-2.5 font-normal text-center">admin</th>
                </tr>
              </thead>
              <tbody>
                {['用户管理', '商品管理', '订单管理', '举报处理', '申诉处理', '管理员管理', '系统设置'].map(domain => (
                  <tr key={domain} className="border-t border-border-hairline">
                    <td className="p-2.5 text-ink-secondary">{domain}</td>
                    <td className="p-2.5 text-center text-cau-gold text-[16px]">◉</td>
                    <td className="p-2.5 text-center text-cau-gold text-[16px]">◉</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-2">
            <NotConnectedPanel title="权限分级（RBAC）尚未接入" missingApis={['GET /admin/roles', 'POST /admin/roles', 'PUT /admin/roles/:id']}>
              <p>当前所有管理员权限相同，无角色和权限矩阵。未来支持：自定义角色、操作级权限控制、权限审计日志。</p>
            </NotConnectedPanel>
          </div>
        </div>
      </div>

      <ConfirmDialog open={deleteConfirm} title="删除管理员" message={`确认删除管理员 #${deleteId}？此操作不可逆，该管理员的所有权限将被撤销。`} confirmLabel="删除" danger onConfirm={() => deleteMutation.mutate()} onCancel={() => setDeleteConfirm(false)} />
    </div>
  );
}
