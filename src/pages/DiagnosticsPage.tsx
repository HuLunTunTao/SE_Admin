import { useQuery } from '@tanstack/react-query';
import { checkHealth, checkAdminTest } from '@/api/diagnostics-api';
import { queryKeys } from '@/api/query-keys';
import { PageHeader } from '@/components/layout/PageHeader';
import { CheckCircle, XCircle, Loader } from 'lucide-react';

export default function DiagnosticsPage() {
  const health = useQuery({
    queryKey: queryKeys.health,
    queryFn: checkHealth,
    refetchInterval: 30_000,
    retry: 1,
  });

  const adminTest = useQuery({
    queryKey: queryKeys.adminTest,
    queryFn: checkAdminTest,
    refetchInterval: 30_000,
    retry: 1,
  });

  return (
    <div>
      <PageHeader title="系统诊断" description="检查后端服务和管理员接口连通性" />

      <div className="space-y-4">
        {/* Health check */}
        <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
          <div className="flex items-center gap-3">
            {health.isLoading ? <Loader size={20} className="text-ink-muted animate-spin" /> :
              health.isError ? <XCircle size={20} className="text-danger" /> :
                health.data?.status === 'ok' ? <CheckCircle size={20} className="text-cau-green" /> :
                  <XCircle size={20} className="text-danger" />}
            <div>
              <h3 className="text-[15px] font-medium">后端健康检查</h3>
              <p className="text-[13px] text-ink-muted mt-1">
                GET /api/v1/health
                {health.isLoading ? ' — 检查中…' :
                  health.isError ? ' — 后端不可达' :
                    ` — 响应: ${JSON.stringify(health.data)}`}
              </p>
            </div>
          </div>
        </div>

        {/* Admin test */}
        <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
          <div className="flex items-center gap-3">
            {adminTest.isLoading ? <Loader size={20} className="text-ink-muted animate-spin" /> :
              adminTest.isError ? <XCircle size={20} className="text-danger" /> :
                <CheckCircle size={20} className="text-cau-green" />}
            <div>
              <h3 className="text-[15px] font-medium">管理员路由测试</h3>
              <p className="text-[13px] text-ink-muted mt-1">
                GET /api/v1/admin/test
                {adminTest.isLoading ? ' — 检查中…' :
                  adminTest.isError ? ' — 管理员 token 过期或路由不可达' :
                    ` — 响应: ${adminTest.data}`}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
