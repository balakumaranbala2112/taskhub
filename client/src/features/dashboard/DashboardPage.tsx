import { CheckCircle2, FolderPlus, Plus } from 'lucide-react';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { PriorityBadge } from '../../components/ui/StatusBadge';
import { formatRelativeTime, formatShortDate, formatTodayLabel, getTodayIso } from '../../lib/format';
import type { DashboardData, ProjectItem, RouteView, TaskItem, TeamMember, UserProfile } from '../../types';

interface DashboardPageProps {
  user: UserProfile;
  data: DashboardData | null;
  team: TeamMember[];
  loading: boolean;
  onToggleTaskComplete: (task: TaskItem) => void;
  onOpenTask: (task: TaskItem) => void;
  onSelectProject: (project: ProjectItem) => void;
  onNavigate: (route: RouteView) => void;
  onOpenNewProject: () => void;
  onOpenNewTask: () => void;
}

export function DashboardPage({
  user,
  data,
  team,
  loading,
  onToggleTaskComplete,
  onOpenTask,
  onSelectProject,
  onNavigate,
  onOpenNewProject,
  onOpenNewTask,
}: DashboardPageProps) {
  const firstName = user.name.split(' ')[0] || 'there';
  const todayIso = getTodayIso();

  const kpis = data?.kpis ?? {
    completedThisWeek: 0,
    completedTotal: 0,
    completedDelta: 'No completions yet',
    inProgress: 0,
    dueToday: 0,
    dueTomorrow: 0,
    overdue: 0,
    sprintProgress: 0,
    totalTaskCount: 0,
    activeTaskCount: 0,
  };
  const focusTasks = data?.focusTasks ?? [];
  const projects = data?.projects ?? [];
  const activities = data?.activities ?? [];

  const circumference = 2 * Math.PI * 15.5;
  const dashOffset = circumference - (kpis.sprintProgress / 100) * circumference;

  const getMember = (id: string) => team.find((m) => m.id === id) ?? team[0];
  const isCompletelyEmpty = !loading && data !== null && projects.length === 0 && kpis.totalTaskCount === 0;

  return (
    <main className="flex-1 max-w-6xl w-full mx-auto px-4 md:px-6 py-6 flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Good day, {firstName}
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {formatTodayLabel()} · {kpis.dueToday} due today across {projects.length}{' '}
            {projects.length === 1 ? 'project' : 'projects'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={onOpenNewProject}>
            <FolderPlus className="w-3.5 h-3.5" strokeWidth={1.6} />
            <span>New project</span>
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={onOpenNewTask}
            disabled={projects.length === 0}
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>New task</span>
          </Button>
        </div>
      </div>

      {/* Hairline KPI Strip */}
      <section
        aria-label="Workspace metrics"
        className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-light-outline-variant dark:divide-dark-outline-variant"
      >
        <div className="p-4 flex flex-col gap-1">
          <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Completed (7d)
          </span>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {kpis.completedThisWeek}
            </span>
            <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              {kpis.completedDelta}
            </span>
          </div>
        </div>

        <div className="p-4 flex flex-col gap-1">
          <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            In progress
          </span>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {kpis.inProgress}
            </span>
            <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {kpis.dueTomorrow} due tomorrow
            </span>
          </div>
        </div>

        <div className="p-4 flex flex-col gap-1">
          <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Overdue
          </span>
          <div className="flex items-baseline justify-between gap-2">
            <span
              className={`font-headline text-headline-lg tabular-nums ${
                kpis.overdue > 0
                  ? 'text-light-danger dark:text-dark-danger'
                  : 'text-light-on-surface dark:text-dark-on-surface'
              }`}
            >
              {kpis.overdue}
            </span>
            <span
              className={`font-caption text-caption ${
                kpis.overdue > 0
                  ? 'text-light-danger dark:text-dark-danger'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              {kpis.overdue > 0 ? 'Needs attention' : 'On schedule'}
            </span>
          </div>
        </div>

        <div className="p-4 flex items-center justify-between gap-3">
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Completion rate
            </span>
            <span className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {kpis.sprintProgress}%
            </span>
          </div>
          <svg
            className="w-11 h-11 -rotate-90 shrink-0"
            viewBox="0 0 36 36"
            aria-label={`${kpis.sprintProgress}% completion rate`}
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
        </div>
      </section>

      {isCompletelyEmpty ? (
        <EmptyState
          icon={<FolderPlus className="w-4 h-4" strokeWidth={1.6} />}
          title="Your workspace is ready"
          description="Create your first project to organize work, then add tasks with due dates and priorities."
          action={
            <Button variant="primary" onClick={onOpenNewProject}>
              <FolderPlus className="w-4 h-4" strokeWidth={1.75} />
              <span>Create first project</span>
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Focus Task List */}
          <section className="lg:col-span-2 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest overflow-hidden">
            <div className="px-4 py-3 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
              <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Focus tasks
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('tasks')}
                className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
              >
                View all ({kpis.totalTaskCount})
              </button>
            </div>

            {focusTasks.length === 0 ? (
              <div className="p-6 text-center flex flex-col items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-light-on-surface-variant dark:text-dark-on-surface-variant" />
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  No tasks created yet.
                </p>
                {projects.length > 0 && (
                  <Button variant="secondary" size="sm" onClick={onOpenNewTask}>
                    Add first task
                  </Button>
                )}
              </div>
            ) : (
              <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                {focusTasks.slice(0, 6).map((task) => {
                  const isDone = task.status === 'Completed';
                  const isOverdue = !isDone && (task.dueDate < todayIso || task.priority === 'Overdue');
                  const assignee = getMember(task.assigneeId);

                  return (
                    <div
                      key={task.id}
                      className="px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-light-surface-container-low/50 dark:hover:bg-dark-surface-container-low/50 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <input
                          type="checkbox"
                          checked={isDone}
                          onChange={() => onToggleTaskComplete(task)}
                          aria-label={`Mark ${task.title} complete`}
                          className="w-4 h-4 rounded-sm border-light-outline dark:border-dark-outline accent-brand-indigo cursor-pointer shrink-0"
                        />
                        <span className="hidden sm:inline font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums shrink-0">
                          {task.code}
                        </span>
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
                      <div className="flex items-center gap-2.5 shrink-0">
                        <PriorityBadge priority={task.priority} status={task.status} doneLabel="Done" />
                        <span
                          className={`hidden sm:inline font-caption text-caption tabular-nums ${
                            isOverdue
                              ? 'text-light-danger dark:text-dark-danger'
                              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                          }`}
                        >
                          {task.dueDate === todayIso ? 'Today' : formatShortDate(task.dueDate)}
                        </span>
                        {assignee && <Avatar src={assignee.avatar} name={assignee.name} size="xs" />}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Right Column */}
          <div className="flex flex-col gap-5">
            <section className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest overflow-hidden">
              <div className="px-4 py-3 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
                <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Projects
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate('projects')}
                  className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
                >
                  All ({projects.length})
                </button>
              </div>

              {projects.length === 0 ? (
                <p className="p-4 font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  No projects yet.
                </p>
              ) : (
                <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                  {projects.slice(0, 4).map((project) => (
                    <button
                      key={project.id}
                      type="button"
                      onClick={() => onSelectProject(project)}
                      className="w-full px-4 py-3 flex items-center justify-between gap-3 hover:bg-light-surface-container-low/50 dark:hover:bg-dark-surface-container-low/50 transition-colors text-left cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface truncate">
                          {project.name}
                        </p>
                        <p className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                          {project.completedTasks}/{project.totalTasks} tasks · Due {formatShortDate(project.dueDate)}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {project.memberIds.slice(0, 2).map((mid) => {
                          const m = getMember(mid);
                          return m ? <Avatar key={mid} src={m.avatar} name={m.name} size="xs" /> : null;
                        })}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest overflow-hidden">
              <div className="px-4 py-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
                <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Recent activity
                </h2>
              </div>
              {activities.length === 0 ? (
                <p className="p-4 font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Activity will appear here as you create and complete work.
                </p>
              ) : (
                <div className="p-4 flex flex-col gap-3">
                  {activities.slice(0, 4).map((act) => (
                    <div key={act.id} className="flex items-start gap-2.5">
                      <Avatar src={act.actorAvatar} name={act.actorName} size="xs" className="mt-0.5" />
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
              )}
            </section>
          </div>
        </div>
      )}
    </main>
  );
}
