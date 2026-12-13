import { AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { Avatar } from '../../components/ui/Avatar';
import { PriorityBadge } from '../../components/ui/StatusBadge';
import { formatRelativeTime, formatShortDate } from '../../lib/format';
import type { DashboardData, ProjectItem, RouteView, TaskItem, TeamMember, UserProfile } from '../../types';

interface DashboardPageProps {
  user: UserProfile;
  data: DashboardData | null;
  team: TeamMember[];
  onToggleTaskComplete: (task: TaskItem) => void;
  onOpenTask: (task: TaskItem) => void;
  onSelectProject: (project: ProjectItem) => void;
  onNavigate: (route: RouteView) => void;
}

export function DashboardPage({
  user,
  data,
  team,
  onToggleTaskComplete,
  onOpenTask,
  onSelectProject,
  onNavigate,
}: DashboardPageProps) {
  const firstName = user.name.split(' ')[0] || 'Alex';
  const kpis = data?.kpis ?? {
    completedThisWeek: 24,
    completedDelta: '+14% vs last wk',
    inProgress: 8,
    dueTomorrow: 3,
    overdue: 2,
    sprintProgress: 78,
    activeTaskCount: 8,
  };
  const focusTasks = data?.focusTasks ?? [];
  const projects = data?.projects ?? [];
  const activities = data?.activities ?? [];

  const circumference = 2 * Math.PI * 15.5;
  const dashOffset = circumference - (kpis.sprintProgress / 100) * circumference;

  const getMember = (id: string) => team.find((m) => m.id === id) ?? team[0];

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto p-gutter-md md:p-gutter-xl flex flex-col gap-gutter-lg">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Good morning, {firstName}
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Sunday, Dec 13 · {Math.min(focusTasks.length, 4)} tasks due today across{' '}
            {projects.length} active projects
          </p>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-emerald" aria-hidden="true" />
            <span className="font-label text-label-md">On track this sprint</span>
          </span>
        </div>
      </div>

      {/* KPI Row */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md items-stretch">
        <article className="h-full rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-sm">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Completed this week
            </span>
            <CheckCircle2 className="w-4 h-4 text-brand-emerald" strokeWidth={1.5} />
          </div>
          <div className="flex items-center justify-between">
            <span className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {kpis.completedThisWeek}
            </span>
            <span className="font-label text-label-md text-light-success dark:text-dark-success tabular-nums">
              {kpis.completedDelta}
            </span>
          </div>
        </article>

        <article className="h-full rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-sm">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              In progress
            </span>
            <Clock className="w-4 h-4 text-brand-indigo" strokeWidth={1.5} />
          </div>
          <div className="flex items-center justify-between">
            <span className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {kpis.inProgress}
            </span>
            <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {kpis.dueTomorrow} due tomorrow
            </span>
          </div>
        </article>

        <article className="h-full rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-sm">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Overdue
            </span>
            <AlertCircle className="w-4 h-4 text-brand-rose" strokeWidth={1.5} />
          </div>
          <div className="flex items-center justify-between">
            <span className="font-headline text-headline-lg text-light-danger dark:text-dark-danger tabular-nums">
              {kpis.overdue}
            </span>
            <span className="font-label text-label-md text-light-danger dark:text-dark-danger">
              {kpis.overdue > 0 ? 'Needs attention' : 'All clear'}
            </span>
          </div>
        </article>

        <article className="h-full rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-sm flex items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Sprint progress
            </span>
            <span className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {kpis.sprintProgress}%
            </span>
          </div>
          <svg
            className="w-14 h-14 -rotate-90 shrink-0"
            viewBox="0 0 36 36"
            aria-label={`${kpis.sprintProgress}% sprint progress`}
          >
            <circle
              cx="18"
              cy="18"
              r="15.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              className="text-light-surface-container dark:text-dark-surface-container"
            />
            <circle
              cx="18"
              cy="18"
              r="15.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeDasharray={circumference.toFixed(1)}
              strokeDashoffset={dashOffset.toFixed(1)}
              strokeLinecap="round"
              className="text-brand-indigo transition-all duration-300"
            />
          </svg>
        </article>
      </section>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
        {/* Today's Focus */}
        <section className="lg:col-span-2 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              Today&apos;s focus
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('tasks')}
              className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
            >
              View all tasks
            </button>
          </div>

          {focusTasks.length === 0 ? (
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant py-6 text-center">
              No tasks scheduled yet. Create your first task from the top bar.
            </p>
          ) : (
            <div className="flex flex-col divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {focusTasks.slice(0, 5).map((task) => {
                const isDone = task.status === 'Completed';
                const assignee = getMember(task.assigneeId);
                return (
                  <div
                    key={task.id}
                    className="py-3 flex items-center justify-between gap-gutter-md"
                  >
                    <div className="flex items-center gap-gutter-sm min-w-0">
                      <input
                        type="checkbox"
                        checked={isDone}
                        onChange={() => onToggleTaskComplete(task)}
                        aria-label={`Mark ${task.title} complete`}
                        className="w-4 h-4 rounded border-light-outline dark:border-dark-outline accent-brand-indigo cursor-pointer shrink-0"
                      />
                      <button
                        type="button"
                        onClick={() => onOpenTask(task)}
                        className={`text-left font-label text-label-lg hover:text-light-primary dark:hover:text-dark-primary truncate cursor-pointer ${
                          isDone
                            ? 'text-light-on-surface-variant dark:text-dark-on-surface-variant line-through'
                            : 'text-light-on-surface dark:text-dark-on-surface'
                        }`}
                      >
                        {task.title}
                      </button>
                    </div>
                    <div className="flex items-center gap-gutter-sm shrink-0">
                      <PriorityBadge priority={task.priority} status={task.status} doneLabel="Done" />
                      <span
                        className={`hidden sm:inline font-caption text-caption tabular-nums ${
                          task.priority === 'Overdue' && !isDone
                            ? 'text-light-danger dark:text-dark-danger'
                            : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                        }`}
                      >
                        {task.dueDate === '2026-12-13' ? 'Today' : formatShortDate(task.dueDate)}
                      </span>
                      {assignee && <Avatar src={assignee.avatar} name={assignee.name} size="xs" />}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Right Column: Active Projects + Recent Activity */}
        <div className="flex flex-col gap-gutter-lg">
          <section className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Active projects
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('projects')}
                className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
              >
                All
              </button>
            </div>

            <div className="flex flex-col gap-gutter-md">
              {projects.slice(0, 3).map((project) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => onSelectProject(project)}
                  className="flex items-center justify-between gap-gutter-sm p-gutter-sm rounded hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors text-left cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface truncate">
                      {project.name}
                    </p>
                    <p className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      {project.completedTasks} / {project.totalTasks} tasks · Due{' '}
                      {formatShortDate(project.dueDate)}
                    </p>
                  </div>
                  <div className="flex -space-x-2 shrink-0">
                    {project.memberIds.slice(0, 2).map((mid) => {
                      const m = getMember(mid);
                      return m ? (
                        <Avatar key={mid} src={m.avatar} name={m.name} size="xs" ring />
                      ) : null;
                    })}
                  </div>
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              Recent activity
            </h2>
            <div className="flex flex-col gap-gutter-sm">
              {activities.slice(0, 3).map((act) => (
                <div key={act.id} className="flex items-start gap-gutter-sm">
                  <Avatar
                    src={act.actorAvatar}
                    name={act.actorName}
                    size="xs"
                    className="mt-0.5"
                  />
                  <div className="min-w-0">
                    <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                      {act.message}
                    </p>
                    <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {formatRelativeTime(act.createdAt)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
