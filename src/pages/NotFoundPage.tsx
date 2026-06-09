import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center h-screen gap-4">
      <h1 className="font-serif text-5xl text-ink-muted">404</h1>
      <p className="text-ink-secondary">页面不存在</p>
      <Link to="/dashboard" className="text-cau-green">返回首页</Link>
    </div>
  );
}
