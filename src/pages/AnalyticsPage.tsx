import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getOverview, getTrends, getCategories } from '@/api/admin-api';
import { queryKeys } from '@/api/query-keys';
import { PageHeader } from '@/components/layout/PageHeader';
import { formatMoney } from '@/utils/format';
import { Users, Package, ShoppingCart, DollarSign } from 'lucide-react';

const RANGES = [
  { value: '7', label: '近 7 天' },
  { value: '30', label: '近 30 天' },
  { value: '90', label: '近 90 天' },
];

function getRange(days: number) {
  const end = new Date(); const start = new Date();
  start.setDate(start.getDate() - days);
  const fmt = (d: Date) => d.toISOString().split('T')[0];
  return { start: fmt(start), end: fmt(end) };
}

export default function AnalyticsPage() {
  const [days, setDays] = useState(30);
  const { start, end } = getRange(days);
  const overview = useQuery({ queryKey: queryKeys.overview(start, end), queryFn: () => getOverview(start, end).then(r => r.data) });
  const trends = useQuery({ queryKey: queryKeys.trends('new_users', 'day', start, end), queryFn: () => getTrends('new_users', 'day', start, end).then(r => r.data) });
  const categories = useQuery({ queryKey: queryKeys.categories(start, end), queryFn: () => getCategories(start, end, 10).then(r => r.data) });

  return (
    <div>
      <PageHeader title="统计分析" description="平台运营数据概览" />
      <div className="flex gap-1 mb-6">
        {RANGES.map(r => <button key={r.value} onClick={() => setDays(Number(r.value))} className={`px-4 py-1.5 border rounded-sm text-[13px] cursor-pointer ${days === Number(r.value) ? 'bg-cau-green text-white border-cau-green' : 'bg-transparent text-ink-secondary border-border-hairline hover:border-cau-green hover:text-cau-green'}`}>{r.label}</button>)}
      </div>

      <div className="grid grid-cols-4 gap-4 mb-8 max-md:grid-cols-2">
        {[
          { icon: Users, label: '新增用户', value: overview.data?.new_users },
          { icon: Package, label: '新增商品', value: overview.data?.new_items },
          { icon: ShoppingCart, label: '完成订单', value: overview.data?.completed_orders },
          { icon: DollarSign, label: 'GMV', value: overview.data ? formatMoney(overview.data.gmv) : '—' },
        ].map((s) => (
          <div key={s.label} className="bg-paper-surface border border-border-hairline rounded-sm p-5 flex flex-col gap-1">
            <s.icon size={20} className="text-ink-muted" />
            <div className="font-serif text-[28px] font-bold text-ink-primary">{s.value ?? '—'}</div>
            <div className="text-[13px] text-ink-muted">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6 max-lg:grid-cols-1">
        <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
          <h3 className="text-[15px] mb-4">趋势（新增用户）</h3>
          {trends.data && trends.data.length > 0 ? (
            <div className="space-y-1">
              {trends.data.map((p) => (
                <div key={p.ts} className="flex justify-between items-center py-1 px-2 hover:bg-paper-bg rounded">
                  <span className="text-sm text-ink-muted">{p.ts}</span>
                  <span className="text-sm text-ink-primary font-medium">{p.value}</span>
                </div>
              ))}
            </div>
          ) : <p className="text-sm text-ink-muted py-4">暂无数据</p>}
        </div>
        <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
          <h3 className="text-[15px] mb-4">热门分类</h3>
          {categories.data && categories.data.length > 0 ? (
            <div className="space-y-1">
              {categories.data.map((c) => (
                <div key={c.category || 'uncategorized'} className="flex justify-between items-center py-1 px-2 hover:bg-paper-bg rounded">
                  <span className="text-sm text-ink-secondary">{c.category || '未分类'}</span>
                  <span className="text-sm text-ink-primary font-medium">{c.item_count}</span>
                </div>
              ))}
            </div>
          ) : <p className="text-sm text-ink-muted py-4">暂无数据</p>}
        </div>
      </div>
    </div>
  );
}
