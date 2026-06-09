import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAdminSession } from '@/auth/useAdminSession';
import { loginAdmin, getAdminProfile } from '@/api/admin-api';
import type { ApiError } from '@/api/types';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAdminSession();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string })?.from || '/dashboard';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) { setError('请输入用户名和密码'); return; }
    setError(''); setLoading(true);
    try {
      const loginResult = await loginAdmin(username, password);
      console.debug('[LoginPage] loginAdmin result:', loginResult);
      const token = loginResult.data.token;
      console.debug('[LoginPage] extracted token:', token?.substring(0, 30) + '...');
      try {
        await login(token);
        try { await getAdminProfile(); navigate(from, { replace: true }); }
        catch { navigate('/setup/bootstrap', { replace: true }); }
      } catch { setError('登录处理失败'); }
    } catch (err) {
      const apiErr = err as ApiError;
      if (apiErr.message === 'unauthorized') setError('用户名或密码错误');
      else if (apiErr.message === 'network_error') setError('无法连接后端服务，请检查服务状态');
      else setError(apiErr.detail || '登录失败');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-paper-bg">
      <div className="bg-paper-surface border border-border-hairline rounded-sm p-10 w-full max-w-[400px]">
        <h1 className="font-serif text-2xl text-ink-primary text-center">SE Admin</h1>
        <p className="text-sm text-ink-muted text-center mt-1 mb-8">管理后台登录</p>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-[13px] text-ink-secondary" htmlFor="username">用户名</label>
            <input id="username" className="h-10 px-3 border border-border-hairline rounded-sm text-sm bg-paper-bright focus:outline-none focus:border-cau-green" type="text" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[13px] text-ink-secondary" htmlFor="password">密码</label>
            <input id="password" className="h-10 px-3 border border-border-hairline rounded-sm text-sm bg-paper-bright focus:outline-none focus:border-cau-green" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
          </div>
          {error && <p className="text-[13px] text-danger p-2 bg-danger-wash rounded-sm">{error}</p>}
          <button className="h-10 bg-cau-green text-white rounded-sm text-[15px] cursor-pointer hover:opacity-90 disabled:opacity-50 mt-2" type="submit" disabled={loading}>
            {loading ? '登录中…' : '登录'}
          </button>
        </form>
      </div>
    </div>
  );
}
