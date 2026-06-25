import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { getOverview, getTrends, getCategories } from '@/api/admin-api';
import { queryKeys } from '@/api/query-keys';
import { PageHeader } from '@/components/layout/PageHeader';
import { formatPrice, presetRangeTs, dateStrToTs, toLocalDateStr } from '@/utils/format';
import { Users, Package, ShoppingCart, Activity, DollarSign } from 'lucide-react';

type Granularity = 'day' | 'week' | 'month';

const PRESETS = [
  { value: 7, label: '近 7 天' },
  { value: 30, label: '近 30 天' },
  { value: 90, label: '近 90 天' },
];

const GRANULARITIES: { value: Granularity; label: string }[] = [
  { value: 'day', label: '按日' },
  { value: 'week', label: '按周' },
  { value: 'month', label: '按月' },
];

// 趋势指标:isMoney 表示后端按「分」返回,展示需 /100。
const TREND_METRICS: { value: string; label: string; isMoney?: boolean }[] = [
  { value: 'new_items', label: '商品发布' },
  { value: 'completed_orders', label: '成交订单' },
  { value: 'active_users', label: '活跃用户' },
  { value: 'new_users', label: '新增用户' },
  { value: 'gmv', label: 'GMV', isMoney: true },
];

const fmtDate = toLocalDateStr;

function bucketLabel(ts: number, g: Granularity): string {
  const d = new Date(ts * 1000);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  if (g === 'month') return `${d.getFullYear()}-${m}`;
  return `${m}-${day}`;
}

const CARD_STYLE =
  'bg-paper-surface border border-border-hairline rounded-sm p-5 flex flex-col gap-1';

export default function AnalyticsPage() {
  const [preset, setPreset] = useState<number | 'custom'>(30);
  const [customStart, setCustomStart] = useState(() => fmtDate(new Date(Date.now() - 30 * 86400 * 1000)));
  const [customEnd, setCustomEnd] = useState(() => fmtDate(new Date()));
  const [granularity, setGranularity] = useState<Granularity>('day');
  const [metric, setMetric] = useState('new_items');

  // 统计接口要 Unix 秒(此前传 YYYY-MM-DD 会被 t.Numeric 拒绝 → 拿不到数据)。
  // 用 useMemo 固定区间,避免 Date.now() 每次渲染变化导致 queryKey 每秒变、反复 refetch。
  const { start, end, startTs, endTs } = useMemo(() => {
    let s: number;
    let e: number;
    if (preset === 'custom') {
      s = dateStrToTs(customStart, false);
      e = dateStrToTs(customEnd, true);
    } else {
      const r = presetRangeTs(preset);
      s = r.start;
      e = r.end;
    }
    return { start: String(s), end: String(e), startTs: s, endTs: e };
  }, [preset, customStart, customEnd]);
  const rangeValid = Number.isFinite(startTs) && Number.isFinite(endTs) && startTs <= endTs;

  const overview = useQuery({
    queryKey: queryKeys.overview(start, end),
    queryFn: () => getOverview(start, end).then((r) => r.data),
    enabled: rangeValid,
  });
  const trends = useQuery({
    queryKey: queryKeys.trends(metric, granularity, start, end),
    queryFn: () => getTrends(metric, granularity, start, end).then((r) => r.data),
    enabled: rangeValid,
  });
  const categories = useQuery({
    queryKey: queryKeys.categories(start, end),
    queryFn: () => getCategories(start, end, 10).then((r) => r.data),
    enabled: rangeValid,
  });

  const metricMeta = TREND_METRICS.find((m) => m.value === metric)!;
  const trendData = (trends.data ?? []).map((p) => ({
    label: bucketLabel(p.ts, granularity),
    value: metricMeta.isMoney ? p.value / 100 : p.value,
  }));
  const fmtTrendValue = (v: number) => (metricMeta.isMoney ? `¥${v.toFixed(2)}` : `${v}`);

  const categoryData = (categories.data ?? []).map((c) => ({
    category: c.category || '未分类',
    item_count: c.item_count,
  }));

  const cards = [
    { icon: Users, label: '新增用户', value: overview.data?.new_users },
    { icon: Package, label: '新增商品', value: overview.data?.new_items },
    { icon: ShoppingCart, label: '成交订单', value: overview.data?.completed_orders },
    { icon: Activity, label: '活跃用户', value: overview.data?.active_users },
    { icon: DollarSign, label: 'GMV', value: overview.data ? formatPrice(overview.data.gmv) : undefined },
  ];

  const btn = (active: boolean) =>
    `px-4 py-1.5 border rounded-sm text-[13px] cursor-pointer ${
      active
        ? 'bg-cau-green text-white border-cau-green'
        : 'bg-transparent text-ink-secondary border-border-hairline hover:border-cau-green hover:text-cau-green'
    }`;

  return (
    <div>
      <PageHeader title="统计分析" description="平台运营数据报表 · 按日/周/月统计与时间段筛选" />

      {/* 筛选区 */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        {PRESETS.map((p) => (
          <button key={p.value} onClick={() => setPreset(p.value)} className={btn(preset === p.value)}>
            {p.label}
          </button>
        ))}
        <button onClick={() => setPreset('custom')} className={btn(preset === 'custom')}>
          自定义
        </button>
        {preset === 'custom' && (
          <span className="flex items-center gap-1">
            <input
              type="date"
              value={customStart}
              max={customEnd}
              onChange={(e) => setCustomStart(e.target.value)}
              className="h-8 px-2 border border-border-hairline rounded-sm text-[13px] bg-paper-surface text-ink-primary"
            />
            <span className="text-ink-muted text-[13px]">至</span>
            <input
              type="date"
              value={customEnd}
              min={customStart}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="h-8 px-2 border border-border-hairline rounded-sm text-[13px] bg-paper-surface text-ink-primary"
            />
          </span>
        )}
        <span className="mx-2 w-px h-5 bg-border-hairline" />
        {GRANULARITIES.map((g) => (
          <button key={g.value} onClick={() => setGranularity(g.value)} className={btn(granularity === g.value)}>
            {g.label}
          </button>
        ))}
      </div>

      {!rangeValid && <p className="text-sm text-danger mb-4">起始日期不能晚于结束日期</p>}

      {/* 指标卡 */}
      <div className="grid grid-cols-5 gap-4 mb-8 max-lg:grid-cols-3 max-md:grid-cols-2">
        {cards.map((s) => (
          <div key={s.label} className={CARD_STYLE}>
            <s.icon size={20} className="text-ink-muted" />
            <div className="font-serif text-[28px] font-bold text-ink-primary">{s.value ?? '—'}</div>
            <div className="text-[13px] text-ink-muted">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6 max-lg:grid-cols-1">
        {/* 趋势折线图 */}
        <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
          <div className="flex items-center justify-between mb-4 gap-2 flex-wrap">
            <h3 className="text-[15px]">趋势</h3>
            <div className="flex gap-1 flex-wrap">
              {TREND_METRICS.map((m) => (
                <button
                  key={m.value}
                  onClick={() => setMetric(m.value)}
                  className={`px-2.5 py-1 border rounded-sm text-[12px] cursor-pointer ${
                    metric === m.value
                      ? 'border-cau-green bg-cau-green-wash text-cau-green'
                      : 'border-border-hairline bg-transparent text-ink-secondary'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
          {trendData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={trendData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e0d6" />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#736b61' }} />
                <YAxis tick={{ fontSize: 12, fill: '#736b61' }} allowDecimals={false} width={48} />
                <Tooltip formatter={(value) => [fmtTrendValue(Number(value)), metricMeta.label]} />
                <Line
                  type="monotone"
                  dataKey="value"
                  name={metricMeta.label}
                  stroke="#00873c"
                  strokeWidth={2}
                  dot={{ r: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-ink-muted py-10 text-center">暂无数据</p>
          )}
        </div>

        {/* 热门分类柱状图 */}
        <div className="bg-paper-surface border border-border-hairline rounded-sm p-5">
          <h3 className="text-[15px] mb-4">热门商品分类(按商品数)</h3>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={categoryData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e0d6" />
                <XAxis dataKey="category" tick={{ fontSize: 12, fill: '#736b61' }} />
                <YAxis tick={{ fontSize: 12, fill: '#736b61' }} allowDecimals={false} width={48} />
                <Tooltip formatter={(value) => [`${Number(value)}`, '商品数']} />
                <Bar dataKey="item_count" name="商品数" fill="#00873c" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-ink-muted py-10 text-center">暂无数据</p>
          )}
        </div>
      </div>
    </div>
  );
}
