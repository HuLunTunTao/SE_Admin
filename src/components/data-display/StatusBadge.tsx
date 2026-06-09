const STATUS_LABELS: Record<string, string> = {
  active: '正常', banned: '封禁',
  pending_review: '待审核', on_sale: '在售', reserved: '已锁定',
  trading: '交易中', sold: '已售', off_shelf: '已下架', rejected: '已拒绝',
  pending_payment: '待付款', escrowed: '已托管', shipped: '已发货',
  disputed: '争议中', completed: '已完成', cancelled: '已取消',
  refunded: '已退款', closed: '已关闭',
  pending: '待处理', accepted: '已采纳', approved: '已通过',
};

type StatusType = 'success' | 'warning' | 'danger' | 'info' | 'muted';

function getStatusType(status: string): StatusType {
  switch (status) {
    case 'active': case 'on_sale': case 'completed': case 'approved': return 'success';
    case 'pending_review': case 'pending': case 'reserved': case 'trading': case 'escrowed': case 'shipped': return 'warning';
    case 'banned': case 'rejected': case 'closed': case 'refunded': case 'cancelled': return 'danger';
    case 'disputed': case 'accepted': return 'info';
    default: return 'muted';
  }
}

const variantStyles: Record<StatusType, string> = {
  success: 'text-cau-green bg-cau-green-wash',
  warning: 'text-cau-gold bg-cau-gold-wash',
  danger: 'text-danger bg-danger-wash',
  info: 'text-info bg-info-wash',
  muted: 'text-ink-muted bg-paper-bg',
};

export function StatusBadge({ status }: { status: string }) {
  const label = STATUS_LABELS[status] || status;
  const type = getStatusType(status);
  return (
    <span className={`inline-block px-2.5 py-0.5 rounded-sm text-xs font-medium whitespace-nowrap ${variantStyles[type]}`}>
      {label}
    </span>
  );
}
