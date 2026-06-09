import { useQuery } from '@tanstack/react-query';
import { useSearchParams, Link } from 'react-router-dom';
import { listAppeals, listReports, listOrders } from '@/api/admin-api';
import { queryKeys } from '@/api/query-keys';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatusBadge } from '@/components/data-display/StatusBadge';
import { formatUnixSeconds } from '@/utils/format';

type CaseType = 'appeal' | 'report' | 'dispute';

export default function CaseListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const caseType = (searchParams.get('type') || 'appeal') as CaseType;
  const page = Number(searchParams.get('page') || '1');

  const appeals = useQuery({ queryKey: queryKeys.appeals({ page, page_size: 20 }), queryFn: () => listAppeals({ page, page_size: 20 }).then(r => r.data), enabled: caseType === 'appeal' });
  const reports = useQuery({ queryKey: queryKeys.reports({ page, page_size: 20 }), queryFn: () => listReports({ page, page_size: 20 }).then(r => r.data), enabled: caseType === 'report' });
  const disputes = useQuery({ queryKey: queryKeys.orders({ status: 'disputed', page, page_size: 20 }), queryFn: () => listOrders({ status: 'disputed', page, page_size: 20 }).then(r => r.data), enabled: caseType === 'dispute' });

  const from = `/cases?${searchParams.toString()}`;
  const tabs: { type: CaseType; label: string }[] = [{ type: 'appeal', label: '邮箱申诉' }, { type: 'report', label: '商品举报' }, { type: 'dispute', label: '订单争议' }];
  const setType = (t: CaseType) => { const p = new URLSearchParams(searchParams); p.set('type', t); p.set('page', '1'); setSearchParams(p); };

  return (
    <div>
      <PageHeader title="案件中心" description="处理邮箱申诉、商品举报和订单争议" />
      <div className="flex gap-1 mb-5">
        {tabs.map(t => <button key={t.type} onClick={() => setType(t.type)} className={`px-5 py-2 border rounded-sm text-sm cursor-pointer ${caseType === t.type ? 'bg-cau-green-wash text-cau-green border-cau-green font-semibold' : 'bg-transparent text-ink-secondary border-border-hairline'}`}>{t.label}</button>)}
      </div>
      <div className="bg-paper-surface border border-border-hairline rounded-sm">
        {caseType === 'appeal' && (appeals.data?.list?.length ? appeals.data.list.map(a => (
          <div key={a.appeal_id} className="flex items-center gap-4 px-4 py-3 border-b border-border-hairline">
            <StatusBadge status={a.status} />
            <Link to={`/cases/appeals/${a.appeal_id}?from=${encodeURIComponent(from)}`} className="text-cau-green flex-1">{a.user_nickname} — {a.email}</Link>
            <span className="text-xs text-ink-muted">{formatUnixSeconds(a.created_at)}</span>
          </div>
        )) : <div className="p-10 text-center text-ink-muted">暂无待处理申诉</div>)}
        {caseType === 'report' && (reports.data?.list?.length ? reports.data.list.map(r => (
          <div key={r.report_id} className="flex items-center gap-4 px-4 py-3 border-b border-border-hairline">
            <StatusBadge status={r.status} />
            <Link to={`/cases/reports/${r.report_id}?from=${encodeURIComponent(from)}`} className="text-cau-green flex-1">{r.reporter_nickname} 举报 {r.item_name}</Link>
            <span className="text-[13px] text-ink-muted">{r.reason}</span>
            <span className="text-xs text-ink-muted">{formatUnixSeconds(r.created_at)}</span>
          </div>
        )) : <div className="p-10 text-center text-ink-muted">暂无待处理举报</div>)}
        {caseType === 'dispute' && (disputes.data?.list?.length ? disputes.data.list.map(o => (
          <div key={o.order_id} className="flex items-center gap-4 px-4 py-3 border-b border-border-hairline">
            <StatusBadge status={o.status} />
            <Link to={`/cases/disputes/${o.order_id}?from=${encodeURIComponent(from)}`} className="text-cau-green flex-1">#{o.order_id} 买家 #{o.buyer_id} ↔ 卖家 #{o.seller_id}</Link>
            <span className="text-[13px] text-ink-secondary">{o.item_name}</span>
            <span className="text-xs text-ink-muted">{formatUnixSeconds(o.created_at)}</span>
          </div>
        )) : <div className="p-10 text-center text-ink-muted">暂无争议订单</div>)}
      </div>
    </div>
  );
}
