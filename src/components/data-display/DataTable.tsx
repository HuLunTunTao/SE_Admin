import type { ReactNode } from 'react';

export interface Column<T> {
  key: string;
  header: string;
  width?: string;
  className?: string;
  render: (row: T) => ReactNode;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[] | undefined;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  emptyText?: string;
  pagination?: {
    page: number;
    pageSize: number;
    total: number;
    onPageChange: (page: number) => void;
  };
}

export function DataTable<T>({
  columns, data, loading, error, onRetry, emptyText = '暂无数据', pagination,
}: DataTableProps<T>) {
  if (loading) {
    return (
      <div className="bg-paper-surface border border-border-hairline rounded-sm">
        <div className="text-center py-16 text-ink-muted text-sm">加载中…</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-paper-surface border border-border-hairline rounded-sm">
        <div className="text-center py-6 text-danger text-sm">
          <p>{error}</p>
          {onRetry && (
            <button className="mt-2 text-[13px] text-cau-green border border-cau-green bg-transparent px-4 py-1 rounded cursor-pointer" onClick={onRetry}>
              重试
            </button>
          )}
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="bg-paper-surface border border-border-hairline rounded-sm">
        <div className="text-center py-16 text-ink-muted text-sm">{emptyText}</div>
      </div>
    );
  }

  const totalPages = pagination ? Math.ceil(pagination.total / pagination.pageSize) : 0;

  return (
    <div className="bg-paper-surface border border-border-hairline rounded-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse table-fixed">
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.key} className={`h-10 text-left px-4 text-xs font-semibold text-ink-muted uppercase tracking-wider bg-paper-bg border-b border-border-hairline ${col.className ?? ''}`} style={col.width ? { width: col.width } : undefined}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => (
              <tr key={i} className="hover:bg-paper-bg">
                {columns.map((col) => (
                  <td key={col.key} className={`h-12 px-4 text-sm text-ink-primary border-b border-border-hairline overflow-hidden text-ellipsis whitespace-nowrap ${col.className ?? ''}`}>
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pagination && (
        <div className="flex justify-between items-center px-4 py-3 border-t border-border-hairline text-[13px] text-ink-muted">
          <span>共 {pagination.total} 条</span>
          {totalPages > 1 && (
            <div className="flex gap-1">
              <button className="w-8 h-8 border border-border-hairline bg-paper-surface text-ink-secondary rounded-sm text-[13px] flex items-center justify-center cursor-pointer hover:border-cau-green hover:text-cau-green disabled:opacity-40 disabled:cursor-default" disabled={pagination.page <= 1} onClick={() => pagination.onPageChange(pagination.page - 1)}>
                ‹
              </button>
              <span className="px-2 leading-8">{pagination.page} / {totalPages}</span>
              <button className="w-8 h-8 border border-border-hairline bg-paper-surface text-ink-secondary rounded-sm text-[13px] flex items-center justify-center cursor-pointer hover:border-cau-green hover:text-cau-green disabled:opacity-40 disabled:cursor-default" disabled={pagination.page >= totalPages} onClick={() => pagination.onPageChange(pagination.page + 1)}>
                ›
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
