import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { NotConnectedPanel, NotConnectedAction } from '@/components/feedback/NotConnected';
import { useToast } from '@/components/feedback/useToast';

function CategorySection() {
  const { showToast } = useToast();
  return (
    <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
      <h3 className="text-[15px] font-serif mb-2">商品分类管理</h3>
      <p className="text-[12px] text-ink-muted mb-3">管理商品分类、子分类和关联模板。</p>
      <div className="flex gap-2 mb-3">
        <div onClick={() => showToast('当前功能未接入', 'warning')}><NotConnectedAction label="添加分类" /></div>
        <div onClick={() => showToast('当前功能未接入', 'warning')}><NotConnectedAction label="批量导入" /></div>
      </div>
      <div className="overflow-hidden rounded-sm border border-border-hairline">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="text-ink-muted text-left bg-paper-bg">
              <th className="p-2 font-normal">分类名称</th>
              <th className="p-2 font-normal">上级分类</th>
              <th className="p-2 font-normal w-16">排序</th>
              <th className="p-2 font-normal w-24">操作</th>
            </tr>
          </thead>
          <tbody>
            {['教材教辅', '电子产品', '生活用品', '运动器材', '其他'].map((cat, i) => (
              <tr key={cat} className="border-t border-border-hairline">
                <td className="p-2 text-ink-secondary">{cat}</td>
                <td className="p-2 text-ink-muted">{i === 0 ? '—' : '父级分类'}</td>
                <td className="p-2 text-ink-muted">{i + 1}</td>
                <td className="p-2">
                  <span className="text-cau-gold text-[12px] cursor-pointer" onClick={() => showToast('当前功能未接入', 'warning')}>编辑 删除</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-2">
        <NotConnectedPanel title="分类管理接口未接入" missingApis={['GET /admin/categories', 'POST /admin/categories']}>
          <p>当前后端未实现分类管理接口。所有分类操作仅为规划展示。</p>
        </NotConnectedPanel>
      </div>
    </div>
  );
}

function KeywordsSection() {
  const { showToast } = useToast();
  const [keyword, setKeyword] = useState('');
  return (
    <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
      <h3 className="text-[15px] font-serif mb-2">违禁词管理</h3>
      <p className="text-[12px] text-ink-muted mb-3">管理商品和消息中的违禁词列表，支持模糊匹配。</p>
      <div className="flex gap-2 mb-3">
        <input className="h-8 px-3 border border-border-hairline rounded-sm text-[13px] bg-paper-bright focus:outline-none focus:border-cau-green w-56" placeholder="搜索关键词..." value={keyword} onChange={e => setKeyword(e.target.value)} />
        <div onClick={() => showToast('当前功能未接入', 'warning')}><NotConnectedAction label="添加" /></div>
        <div onClick={() => showToast('当前功能未接入', 'warning')}><NotConnectedAction label="批量导入" /></div>
      </div>
      <div className="overflow-hidden rounded-sm border border-border-hairline">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="text-ink-muted text-left bg-paper-bg">
              <th className="p-2 font-normal">关键词</th>
              <th className="p-2 font-normal">创建时间</th>
              <th className="p-2 font-normal w-20">状态</th>
              <th className="p-2 font-normal w-16">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-t border-border-hairline">
              <td colSpan={4} className="p-4 text-center text-ink-muted text-[13px]">功能未接入 — 暂无数据</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="mt-2">
        <NotConnectedPanel title="违禁词管理接口未接入" missingApis={['GET /admin/banned_keywords', 'POST /admin/banned_keywords']}>
          <p>当前后端未实现违禁词管理接口。</p>
        </NotConnectedPanel>
      </div>
    </div>
  );
}

function RbacSection() {
  return (
    <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
      <h3 className="text-[15px] font-serif mb-2">权限矩阵</h3>
      <p className="text-[12px] text-ink-muted mb-3">管理员角色和操作级权限配置。当前所有管理员权限相同，无 RBAC 系统。</p>
      <div className="overflow-hidden rounded-sm border border-border-hairline">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="text-ink-muted text-left bg-paper-bg">
              <th className="p-2 font-normal">操作域</th>
              <th className="p-2 font-normal text-center w-24">super_admin</th>
              <th className="p-2 font-normal text-center w-20">admin</th>
            </tr>
          </thead>
          <tbody>
            {[
              { domain: '用户管理', ops: '查看/封禁/解封' },
              { domain: '商品管理', ops: '审核/下架/恢复' },
              { domain: '订单管理', ops: '查看/关闭' },
              { domain: '举报处理', ops: '采纳/驳回' },
              { domain: '申诉处理', ops: '通过/驳回' },
              { domain: '管理员管理', ops: '新增/删除' },
              { domain: '系统设置', ops: '配置/诊断' },
            ].map(row => (
              <tr key={row.domain} className="border-t border-border-hairline">
                <td className="p-2 text-ink-secondary">{row.domain}<span className="text-[11px] text-ink-muted ml-2">{row.ops}</span></td>
                <td className="p-2 text-center text-cau-gold text-[14px]">●</td>
                <td className="p-2 text-center text-cau-gold text-[14px]">●</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-2">
        <NotConnectedPanel title="权限分级（RBAC）未接入" missingApis={['GET /admin/roles', 'POST /admin/roles', 'PUT /admin/roles/:id']}>
          <p>当前所有管理员权限相同。未来支持：自定义角色、操作级权限控制、权限变更审计。</p>
        </NotConnectedPanel>
      </div>
    </div>
  );
}

function AuditExportSection() {
  const { showToast } = useToast();
  return (
    <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
      <h3 className="text-[15px] font-serif mb-2">审计日志导出与保留策略</h3>
      <p className="text-[12px] text-ink-muted mb-3">导出操作日志和配置自动清理策略。</p>

      <h4 className="text-[13px] text-ink-primary font-medium mb-2">导出操作日志</h4>
      <div className="flex items-center gap-2 mb-3 flex-wrap">
        <input className="h-8 px-2 border border-border-hairline rounded-sm text-[13px] bg-paper-bright w-32" type="date" disabled />
        <span className="text-ink-muted text-[13px]">至</span>
        <input className="h-8 px-2 border border-border-hairline rounded-sm text-[13px] bg-paper-bright w-32" type="date" disabled />
        <select className="h-8 px-2 border border-border-hairline rounded-sm text-[13px] bg-paper-bright" disabled>
          <option>CSV</option>
          <option>JSON</option>
          <option>Excel</option>
        </select>
        <div onClick={() => showToast('当前功能未接入', 'warning')}><NotConnectedAction label="导出" /></div>
      </div>

      <h4 className="text-[13px] text-ink-primary font-medium mb-2 mt-4">保留策略</h4>
      <div className="flex items-center gap-3 text-[13px]">
        <span className="text-ink-muted">保留天数</span>
        <input className="h-8 px-2 w-24 border border-border-hairline rounded-sm bg-paper-bright" type="number" defaultValue="90" disabled />
        <div onClick={() => showToast('当前功能未接入', 'warning')}><NotConnectedAction label="保存" /></div>
      </div>
      <div className="mt-2">
        <NotConnectedPanel title="日志导出接口未接入" missingApis={['POST /admin/logs/export']}>
          <p>当前后端未实现操作日志导出和保留策略接口。</p>
        </NotConnectedPanel>
      </div>
    </div>
  );
}

function ReviewGovernanceSection() {
  const { showToast } = useToast();
  return (
    <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
      <h3 className="text-[15px] font-serif mb-2">评价治理</h3>
      <p className="text-[12px] text-ink-muted mb-3">管理用户评价，隐藏违规评价。评价治理不作为惩罚依据。</p>
      <div className="overflow-hidden rounded-sm border border-border-hairline">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="text-ink-muted text-left bg-paper-bg">
              <th className="p-2 font-normal">商品</th>
              <th className="p-2 font-normal">用户</th>
              <th className="p-2 font-normal w-16">评分</th>
              <th className="p-2 font-normal">内容</th>
              <th className="p-2 font-normal w-28">时间</th>
              <th className="p-2 font-normal w-20">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-t border-border-hairline">
              <td colSpan={6} className="p-4 text-center text-ink-muted text-[13px]">功能未接入 — 暂无数据</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="flex gap-2 mt-3">
        <div onClick={() => showToast('当前功能未接入', 'warning')}><NotConnectedAction label="隐藏评价" /></div>
        <div onClick={() => showToast('当前功能未接入', 'warning')}><NotConnectedAction label="恢复评价" /></div>
      </div>
      <div className="mt-2">
        <NotConnectedPanel title="评价治理接口未接入" missingApis={['GET /admin/reviews', 'POST /admin/reviews/:id/hide', 'POST /admin/reviews/:id/restore']}>
          <p>当前后端未实现管理端评价接口。规划中支持：评价列表查询、隐藏违规评价、恢复评价。</p>
        </NotConnectedPanel>
      </div>
    </div>
  );
}

function AiConfigCard() {
  return (
    <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
      <h3 className="text-[15px] font-serif mb-2">AI 配置</h3>
      <p className="text-[12px] text-ink-muted mb-3">管理 AI 提供商，配置 API Key、模型和视觉能力，测试连通性。</p>
      <Link
        to="/settings/ai-configs"
        className="inline-block px-3 py-1 border border-cau-green rounded-sm text-[13px] text-cau-green no-underline hover:bg-cau-green-wash"
      >
        管理 AI 提供商 →
      </Link>
    </div>
  );
}

function GlmEmbeddingCard() {
  return (
    <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
      <h3 className="text-[15px] font-serif mb-2">GLM Embedding 测试</h3>
      <p className="text-[12px] text-ink-muted mb-3">测试智谱 Embedding API，输入文本获取向量表示。</p>
      <Link
        to="/settings/glm-embedding"
        className="inline-block px-3 py-1 border border-cau-green rounded-sm text-[13px] text-cau-green no-underline hover:bg-cau-green-wash"
      >
        Embedding 测试 →
      </Link>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <div>
      <PageHeader title="系统设置"
        actions={<Link to="/settings/diagnostics" className="px-3 py-1 border border-cau-green rounded-sm text-[13px] text-cau-green no-underline hover:bg-cau-green-wash">系统诊断 →</Link>} />

      <div className="grid grid-cols-2 gap-6 max-lg:grid-cols-1">
        <AiConfigCard />
        <GlmEmbeddingCard />
        <CategorySection />
        <KeywordsSection />
        <RbacSection />
        <AuditExportSection />
        <ReviewGovernanceSection />
      </div>
    </div>
  );
}
