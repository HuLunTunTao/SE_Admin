import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAdminSession } from '@/auth/useAdminSession';
import { registerAdmin, deleteAdmin, changeAdminPassword, listAdmins, listRoles } from '@/api/admin-api';
import { queryKeys } from '@/api/query-keys';
import { PageHeader } from '@/components/layout/PageHeader';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { useToast } from '@/components/feedback/useToast';
import { formatUnixSeconds } from '@/utils/format';
import type { ApiError } from '@/api/types';

export default function AdminManagePage() {
  const { profile } = useAdminSession();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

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

  const adminsQuery = useQuery({
    queryKey: queryKeys.admins({ page: 1, page_size: 100 }),
    queryFn: () => listAdmins({ page: 1, page_size: 100 }).then((r) => r.data),
  });
  const admins = adminsQuery.data?.list ?? adminsQuery.data?.admins ?? [];

  const rolesQuery = useQuery({
    queryKey: queryKeys.roles,
    queryFn: () => listRoles().then((r) => r.data.roles),
  });
  const roles = rolesQuery.data ?? [];
  const allPerms = Array.from(new Set(roles.flatMap((r) => r.permissions))).sort();

  const invalidateAdmins = () => queryClient.invalidateQueries({ queryKey: ['admin', 'admins'] });

  const changePwMutation = useMutation({
    mutationFn: () => changeAdminPassword(oldPw, newPw),
    onSuccess: () => { showToast('密码修改成功', 'success'); setOldPw(''); setNewPw(''); setConfirmPw(''); },
    onError: (err: ApiError) => showToast(err.detail || '修改失败', 'error'),
  });

  const registerMutation = useMutation({
    mutationFn: () => registerAdmin(newUser, newPass),
    onSuccess: () => { showToast('管理员创建成功', 'success'); setNewUser(''); setNewPass(''); setConfirmNewPass(''); invalidateAdmins(); },
    onError: (err: ApiError) => showToast(err.detail || '创建失败', 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteAdmin(Number(deleteId)),
    onSuccess: () => { showToast('删除成功', 'success'); setDeleteId(''); setDeleteConfirm(false); invalidateAdmins(); },
    onError: (err: ApiError) => { showToast(err.detail || '删除失败', 'error'); setDeleteConfirm(false); },
  });

  const requestDelete = (id: number) => {
    if (String(profile?.admin_id) === String(id)) { showToast('不能删除当前管理员', 'error'); return; }
    setDeleteId(String(id));
    setDeleteConfirm(true);
  };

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

      {/* Section 3: Admin list */}
      <div className="mb-6">
        <h2 className="font-serif text-lg text-ink-primary mb-3">管理员列表</h2>
        <div className="bg-paper-surface border border-border-hairline rounded-sm overflow-hidden">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="text-ink-muted text-left bg-paper-bg">
                <th className="p-2.5 font-normal">ID</th>
                <th className="p-2.5 font-normal">用户名</th>
                <th className="p-2.5 font-normal">创建时间</th>
                <th className="p-2.5 font-normal">最后登录</th>
                <th className="p-2.5 font-normal w-20">操作</th>
              </tr>
            </thead>
            <tbody>
              {adminsQuery.isLoading && <tr className="border-t border-border-hairline"><td colSpan={5} className="p-6 text-center text-ink-muted">加载中…</td></tr>}
              {adminsQuery.isError && <tr className="border-t border-border-hairline"><td colSpan={5} className="p-6 text-center text-ink-muted">加载失败，请重试</td></tr>}
              {!adminsQuery.isLoading && !adminsQuery.isError && admins.length === 0 && <tr className="border-t border-border-hairline"><td colSpan={5} className="p-6 text-center text-ink-muted">暂无管理员</td></tr>}
              {!adminsQuery.isLoading && !adminsQuery.isError && admins.map((a) => {
                const isSelf = String(profile?.admin_id) === String(a.admin_id);
                return (
                  <tr key={a.admin_id} className="border-t border-border-hairline">
                    <td className="p-2.5 text-ink-secondary">#{a.admin_id}</td>
                    <td className="p-2.5 text-ink-primary">{a.username}{isSelf && <span className="ml-2 text-[11px] text-cau-green">当前</span>}</td>
                    <td className="p-2.5 text-ink-muted">{formatUnixSeconds(a.created_at)}</td>
                    <td className="p-2.5 text-ink-muted">{a.last_login_at ? formatUnixSeconds(a.last_login_at) : '—'}</td>
                    <td className="p-2.5">
                      {isSelf ? (
                        <span className="text-ink-muted text-[12px]">—</span>
                      ) : (
                        <button className="text-danger text-[12px] hover:underline" onClick={() => requestDelete(a.admin_id)}>删除</button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="text-[12px] text-ink-muted mt-2">删除操作不可逆，被删除的管理员将失去所有权限，操作会被记录到审计日志。</p>
      </div>

      {/* Section 4: Permission matrix (read-only, RBAC placeholder) */}
      <div className="mb-6">
        <h2 className="font-serif text-lg text-ink-primary mb-3">权限矩阵</h2>
        <div className="bg-paper-surface border border-border-hairline rounded-sm overflow-hidden">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="text-ink-muted text-left bg-paper-bg">
                <th className="p-2.5 font-normal">权限</th>
                {roles.map((r) => <th key={r.role_id} className="p-2.5 font-normal text-center">{r.name}</th>)}
              </tr>
            </thead>
            <tbody>
              {rolesQuery.isLoading && <tr className="border-t border-border-hairline"><td colSpan={Math.max(2, roles.length + 1)} className="p-6 text-center text-ink-muted">加载中…</td></tr>}
              {!rolesQuery.isLoading && allPerms.length === 0 && <tr className="border-t border-border-hairline"><td colSpan={Math.max(2, roles.length + 1)} className="p-6 text-center text-ink-muted">暂无权限定义</td></tr>}
              {!rolesQuery.isLoading && allPerms.map((perm) => (
                <tr key={perm} className="border-t border-border-hairline">
                  <td className="p-2.5 text-ink-secondary font-mono text-[12px]">{perm}</td>
                  {roles.map((r) => (
                    <td key={r.role_id} className="p-2.5 text-center text-[16px]">
                      {r.permissions.includes(perm) ? <span className="text-cau-gold">◉</span> : <span className="text-ink-muted">—</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-[12px] text-ink-muted mt-2">当前为 RBAC 占位实现，仅 super_admin 单一角色，暂不支持自定义角色与操作级权限编辑。</p>
      </div>

      <ConfirmDialog open={deleteConfirm} title="删除管理员" message={`确认删除管理员 #${deleteId}？此操作不可逆，该管理员的所有权限将被撤销。`} confirmLabel="删除" danger onConfirm={() => deleteMutation.mutate()} onCancel={() => setDeleteConfirm(false)} />
    </div>
  );
}
