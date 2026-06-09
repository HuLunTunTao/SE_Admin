import { AlertTriangle } from 'lucide-react';
import type { ReactNode } from 'react';

interface NotConnectedActionProps {
  label?: string;
  onClick?: () => void;
}

export function NotConnectedAction({ label = '当前功能未接入', onClick }: NotConnectedActionProps) {
  return (
    <button
      type="button"
      className="px-4 py-1.5 border border-cau-gold bg-cau-gold-wash text-cau-gold rounded text-sm cursor-pointer hover:bg-cau-gold hover:text-white transition-colors"
      onClick={onClick}
      title="此功能后端尚未实现"
    >
      {label}
    </button>
  );
}

interface NotConnectedPanelProps {
  title?: string;
  children?: ReactNode;
  missingApis?: string[];
}

export function NotConnectedPanel({ title = '此功能尚未接入', children, missingApis }: NotConnectedPanelProps) {
  return (
    <div className="bg-cau-gold-wash border border-cau-gold rounded p-5 mb-4">
      <div className="flex items-center gap-2.5 mb-3">
        <AlertTriangle size={20} className="text-cau-gold shrink-0" />
        <span className="text-[15px] font-semibold text-ink-primary">{title}</span>
      </div>
      {children && <div className="text-sm text-ink-secondary leading-relaxed">{children}</div>}
      {missingApis && missingApis.length > 0 && (
        <div className="mt-3 text-[13px] text-ink-muted">
          <span className="mr-2">缺少后端接口：</span>
          {missingApis.map((api) => (
            <code key={api} className="inline-block bg-paper-surface px-1.5 py-0.5 rounded-sm text-xs border border-border-hairline m-0.5">
              {api}
            </code>
          ))}
        </div>
      )}
    </div>
  );
}
