import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <div className="flex justify-between items-start mb-6 gap-4">
      <div>
        <h1 className="font-serif text-2xl text-ink-primary font-bold leading-tight">{title}</h1>
        {description && <p className="text-[13px] text-ink-muted mt-1 leading-relaxed">{description}</p>}
      </div>
      {actions && <div className="flex gap-2 shrink-0">{actions}</div>}
    </div>
  );
}
