import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdminSession } from '@/auth/useAdminSession';
import { bootstrapAdmin } from '@/api/admin-api';
import type { ApiError } from '@/api/types';

export default function BootstrapPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { logout, token } = useAdminSession();
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) navigate('/login', { replace: true });
  }, [token, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) { setError('请输入用户名'); return; }
    if (password.length < 8) { setError('密码至少 8 位'); return; }
    if (password !== confirm) { setError('两次密码不一致'); return; }
    setError(''); setLoading(true);
    try {
      await bootstrapAdmin(username, password);
      await logout();
      navigate('/login', { replace: true, state: { message: '管理员初始化成功，请用新账号登录' } });
    } catch (err) {
      const apiErr = err as ApiError;
      if (apiErr.message === 'conflict') {
        setError('管理员已存在，无法重复初始化');
        setTimeout(() => navigate('/login', { replace: true }), 2000);
      } else { setError(apiErr.detail || '初始化失败'); }
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-paper-bg">
      <div className="bg-paper-surface border border-border-hairline rounded-sm p-10 w-full max-w-[420px]">
        <h1 className="font-serif text-[22px] text-ink-primary text-center">首次管理员初始化</h1>
        <p className="text-sm text-ink-muted text-center mt-1 mb-7">创建第一个持久管理员账号</p>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          <div className="flex flex-col gap-1">
            <label className="text-[13px] text-ink-secondary" htmlFor="username">用户名</label>
            <input id="username" className="h-10 px-3 border border-border-hairline rounded-sm text-sm bg-paper-bright focus:outline-none focus:border-cau-green" value={username} onChange={(e) => setUsername(e.target.value)} />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[13px] text-ink-secondary" htmlFor="password">密码</label>
            <input id="password" className="h-10 px-3 border border-border-hairline rounded-sm text-sm bg-paper-bright focus:outline-none focus:border-cau-green" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="至少 8 位" />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[13px] text-ink-secondary" htmlFor="confirm">确认密码</label>
            <input id="confirm" className="h-10 px-3 border border-border-hairline rounded-sm text-sm bg-paper-bright focus:outline-none focus:border-cau-green" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          </div>
          {error && <p className="text-[13px] text-danger p-2 bg-danger-wash rounded-sm">{error}</p>}
          <button className="h-10 bg-cau-green text-white rounded-sm text-[15px] cursor-pointer hover:opacity-90 disabled:opacity-50" type="submit" disabled={loading}>
            {loading ? '创建中…' : '创建管理员'}
          </button>
        </form>
      </div>
    </div>
  );
}
