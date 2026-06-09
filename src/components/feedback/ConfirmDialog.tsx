import { useState, useEffect, useRef } from 'react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  requireReason?: boolean;
  reasonLabel?: string;
  onConfirm: (reason?: string) => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open, title, message, confirmLabel = '确认', danger = false,
  requireReason = false, reasonLabel = '原因', onConfirm, onCancel,
}: ConfirmDialogProps) {
  const [reason, setReason] = useState('');
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (open) { setReason(''); setTimeout(() => inputRef.current?.focus(), 50); }
  }, [open]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && open) onCancel(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onCancel]);

  if (!open) return null;

  const canConfirm = !requireReason || reason.trim().length > 0;

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50" role="presentation" onClick={onCancel}>
      <div className="bg-paper-surface border border-border-hairline rounded-sm p-6 max-w-md w-[90%] shadow-lg" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="text-base font-semibold mb-2 text-ink-primary">{title}</div>
        <div className="text-sm text-ink-secondary mb-4 leading-relaxed">{message}</div>
        {requireReason && (
          <div className="mb-4">
            <label className="block text-[13px] text-ink-secondary mb-1">{reasonLabel}</label>
            <textarea
              ref={inputRef}
              className="w-full min-h-[80px] p-2 border border-border-hairline rounded-sm text-sm resize-y bg-paper-bright focus:outline-none focus:border-cau-green"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="请填写原因…"
            />
          </div>
        )}
        <div className="flex justify-end gap-2">
          <button className="px-5 py-2 border border-border-hairline bg-transparent text-ink-secondary rounded text-sm hover:bg-paper-bg" onClick={onCancel}>取消</button>
          {danger ? (
            <button className="px-5 py-2 border border-danger bg-transparent text-danger rounded text-sm hover:bg-danger hover:text-white disabled:opacity-50" disabled={!canConfirm} onClick={() => onConfirm(reason || undefined)}>{confirmLabel}</button>
          ) : (
            <button className="px-5 py-2 bg-cau-green text-white rounded text-sm hover:opacity-90 disabled:opacity-50" disabled={!canConfirm} onClick={() => onConfirm(reason || undefined)}>{confirmLabel}</button>
          )}
        </div>
      </div>
    </div>
  );
}
