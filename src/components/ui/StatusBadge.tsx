import type { ProjectStatus, TaskPriority, TaskStatus } from '../../types';

export function PriorityBadge({
  priority,
  status,
  doneLabel = 'Done',
}: {
  priority: TaskPriority;
  status?: TaskStatus;
  doneLabel?: string;
}) {
  if (status === 'Completed') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container whitespace-nowrap shrink-0">
        <span className="w-1.5 h-1.5 rounded-full bg-brand-emerald" aria-hidden="true" />
        <span className="font-label text-label-md">{doneLabel}</span>
      </span>
    );
  }

  if (priority === 'High' || priority === 'Overdue') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-light-danger-container dark:bg-dark-danger-container text-light-on-danger-container dark:text-dark-on-danger-container whitespace-nowrap shrink-0">
        <span className="w-1.5 h-1.5 rounded-full bg-brand-rose" aria-hidden="true" />
        <span className="font-label text-label-md">{priority}</span>
      </span>
    );
  }

  if (priority === 'Medium') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-light-warning-container dark:bg-dark-warning-container text-light-on-warning-container dark:text-dark-on-warning-container whitespace-nowrap shrink-0">
        <span className="w-1.5 h-1.5 rounded-full bg-brand-amber" aria-hidden="true" />
        <span className="font-label text-label-md">Medium</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container whitespace-nowrap shrink-0">
      <span className="w-1.5 h-1.5 rounded-full bg-brand-indigo" aria-hidden="true" />
      <span className="font-label text-label-md">Low</span>
    </span>
  );
}

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  if (status === 'On track') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container whitespace-nowrap shrink-0">
        <span className="w-1.5 h-1.5 rounded-full bg-brand-emerald" aria-hidden="true" />
        <span className="font-label text-label-md">On track</span>
      </span>
    );
  }
  if (status === 'In review') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-light-warning-container dark:bg-dark-warning-container text-light-on-warning-container dark:text-dark-on-warning-container whitespace-nowrap shrink-0">
        <span className="w-1.5 h-1.5 rounded-full bg-brand-amber" aria-hidden="true" />
        <span className="font-label text-label-md">In review</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-light-danger-container dark:bg-dark-danger-container text-light-on-danger-container dark:text-dark-on-danger-container whitespace-nowrap shrink-0">
      <span className="w-1.5 h-1.5 rounded-full bg-brand-rose" aria-hidden="true" />
      <span className="font-label text-label-md">At risk</span>
    </span>
  );
}
