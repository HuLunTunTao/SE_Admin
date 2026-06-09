import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { NotConnectedPanel } from '@/components/feedback/NotConnected';

export default function SettingsPage() {
  return (
    <div>
      <PageHeader title="系统设置"
        actions={<Link to="/settings/diagnostics" className="px-3 py-1 border border-cau-green rounded-sm text-[13px] text-cau-green no-underline hover:bg-cau-green-wash">系统诊断 →</Link>} />

      <div className="grid grid-cols-2 gap-6 max-lg:grid-cols-1">
        <NotConnectedPanel title="商品分类管理" missingApis={['GET /admin/categories', 'POST /admin/categories']}>
          <p>管理商品分类、子分类和关联模板。当前后端未实现分类管理接口。</p>
        </NotConnectedPanel>
        <NotConnectedPanel title="违禁词管理" missingApis={['GET /admin/banned_keywords', 'POST /admin/banned_keywords']}>
          <p>管理商品和消息中的违禁词列表。当前后端未实现。</p>
        </NotConnectedPanel>
        <NotConnectedPanel title="权限矩阵" missingApis={['GET /admin/roles', 'POST /admin/roles']}>
          <p>管理员角色和权限配置。当前所有管理员权限相同，无 RBAC。</p>
        </NotConnectedPanel>
        <NotConnectedPanel title="审计日志导出与保留策略" missingApis={['POST /admin/logs/export']}>
          <p>操作日志导出和自动清理策略配置。当前后端未实现。</p>
        </NotConnectedPanel>
        <NotConnectedPanel title="评价治理" missingApis={['GET /admin/reviews', 'POST /admin/reviews/:id/hide']}>
          <p>管理用户评价，隐藏违规评价。当前后端未实现管理端评价接口。</p>
        </NotConnectedPanel>
      </div>
    </div>
  );
}
