import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  compact?: boolean;
}

export function EmptyState({ icon, title, description, action, compact = false }: EmptyStateProps) {
  return (
    <div
      className={`rounded-md border border-dashed border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-center flex flex-col items-center justify-center ${
        compact ? 'px-4 py-8 gap-2' : 'px-6 py-12 gap-3'
      }`}
    >
      <div className="w-9 h-9 rounded-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant flex items-center justify-center">
        {icon}
      </div>
      <div className="max-w-sm flex flex-col gap-1">
        <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
          {title}
        </p>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {description}
        </p>
      </div>
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}
