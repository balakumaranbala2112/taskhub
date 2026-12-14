import { useMemo, useState, type DragEvent } from 'react';
import { CheckSquare, Kanban, List, Plus, Search, X } from 'lucide-react';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { PriorityBadge } from '../../components/ui/StatusBadge';
import { formatShortDate, getTodayIso } from '../../lib/format';
import type { ProjectItem, TaskItem, TaskPriority, TaskStatus, TeamMember } from '../../types';

interface MyTasksPageProps {
  tasks: TaskItem[];
  projects: ProjectItem[];
  team: TeamMember[];
  projectFilterId: string | null;
  onClearProjectFilter: () => void;
  onToggleTaskComplete: (task: TaskItem) => void;
  onMoveTaskStatus: (taskId: string, status: TaskStatus) => void;
  onOpenTask: (task: TaskItem) => void;
  onOpenNewTask: () => void;
}

const COLUMNS: TaskStatus[] = ['To Do', 'In Progress', 'Completed'];
const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  Overdue: 0,
  High: 1,
  Medium: 2,
  Low: 3,
};

export function MyTasksPage({
  tasks,
  projects,
  team,
  projectFilterId,
  onClearProjectFilter,
  onToggleTaskComplete,
  onMoveTaskStatus,
  onOpenTask,
  onOpenNewTask,
}: MyTasksPageProps) {
  const [viewMode, setViewMode] = useState<'list' | 'board'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | TaskStatus>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | TaskPriority>('ALL');
  const [sortBy, setSortBy] = useState<'dueDate' | 'priority' | 'title' | 'createdAt'>('dueDate');
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dropColumn, setDropColumn] = useState<TaskStatus | null>(null);

  const todayIso = getTodayIso();

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const result = tasks.filter((task) => {
      if (projectFilterId && task.projectId !== projectFilterId) return false;
      if (statusFilter !== 'ALL' && task.status !== statusFilter) return false;
      if (priorityFilter !== 'ALL' && task.priority !== priorityFilter) return false;
      if (q) {
        const hay = `${task.code} ${task.title} ${task.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...result].sort((a, b) => {
      if (sortBy === 'priority') return PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'createdAt') return b.createdAt.localeCompare(a.createdAt);
      return a.dueDate.localeCompare(b.dueDate);
    });
  }, [tasks, projectFilterId, statusFilter, priorityFilter, searchQuery, sortBy]);

  const activeCount = filteredTasks.filter((t) => t.status !== 'Completed').length;
  const activeProject = projectFilterId ? projects.find((p) => p.id === projectFilterId) : null;
  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    statusFilter !== 'ALL' ||
    priorityFilter !== 'ALL' ||
    Boolean(projectFilterId);

  const getProjectName = (projectId: string) =>
    projects.find((p) => p.id === projectId)?.name ?? 'Workspace';
  const getMember = (id: string) => team.find((m) => m.id === id) ?? team[0];

  const handleDragStart = (e: DragEvent, taskId: string) => {
    setDraggedTaskId(taskId);
    e.dataTransfer.setData('text/plain', taskId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDrop = (e: DragEvent, targetStatus: TaskStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain') || draggedTaskId;
    setDraggedTaskId(null);
    setDropColumn(null);
    if (taskId) {
      onMoveTaskStatus(taskId, targetStatus);
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('ALL');
    setPriorityFilter('ALL');
    if (projectFilterId) onClearProjectFilter();
  };

  return (
    <main className="flex-1 max-w-6xl w-full mx-auto px-4 md:px-6 py-6 flex flex-col gap-5">
      {/* Header & View Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
              My Tasks
            </h1>
            {activeProject && (
              <button
                type="button"
                onClick={onClearProjectFilter}
                className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-md cursor-pointer"
              >
                <span>{activeProject.name}</span>
                <X className="w-3 h-3" strokeWidth={1.75} />
              </button>
            )}
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {activeCount} open · {filteredTasks.length} shown
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div
            className="inline-flex p-0.5 rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant"
            role="tablist"
            aria-label="Task view mode"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'list'}
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm font-label text-label-md transition-colors cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface shadow-xs'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              <List className="w-3.5 h-3.5" strokeWidth={1.6} />
              <span>List</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'board'}
              onClick={() => setViewMode('board')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm font-label text-label-md transition-colors cursor-pointer ${
                viewMode === 'board'
                  ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface shadow-xs'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              <Kanban className="w-3.5 h-3.5" strokeWidth={1.6} />
              <span>Board</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter / Search / Sort Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search
            className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-light-on-surface-variant dark:text-dark-on-surface-variant pointer-events-none"
            strokeWidth={1.6}
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Filter tasks"
            placeholder="Filter by title or code..."
            className="w-full h-8 rounded-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low pl-8 pr-3 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/70 focus:border-brand-indigo focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'ALL' | TaskStatus)}
          className="h-8 rounded-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-2.5 font-label text-label-md text-light-on-surface dark:text-dark-on-surface focus:border-brand-indigo focus:outline-none cursor-pointer"
        >
          <option value="ALL">All statuses</option>
          <option value="To Do">To Do</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>

        <select
          aria-label="Filter by priority"
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value as 'ALL' | TaskPriority)}
          className="h-8 rounded-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-2.5 font-label text-label-md text-light-on-surface dark:text-dark-on-surface focus:border-brand-indigo focus:outline-none cursor-pointer"
        >
          <option value="ALL">All priorities</option>
          <option value="Overdue">Overdue</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>

        <select
          aria-label="Sort tasks"
          value={sortBy}
          onChange={(e) =>
            setSortBy(e.target.value as 'dueDate' | 'priority' | 'title' | 'createdAt')
          }
          className="h-8 rounded-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-2.5 font-label text-label-md text-light-on-surface dark:text-dark-on-surface focus:border-brand-indigo focus:outline-none cursor-pointer"
        >
          <option value="dueDate">Sort: Due date</option>
          <option value="priority">Sort: Priority</option>
          <option value="title">Sort: Title</option>
          <option value="createdAt">Sort: Newest</option>
        </select>

        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            Reset
          </Button>
        )}
      </div>

      {/* Empty State when workspace has no tasks at all */}
      {tasks.length === 0 ? (
        <EmptyState
          icon={<CheckSquare className="w-4 h-4" strokeWidth={1.6} />}
          title="No tasks yet"
          description={
            projects.length === 0
              ? 'Create a project first, then add tasks to organize your workflow.'
              : 'Create your first task to start tracking progress in List or Board view.'
          }
          action={
            projects.length > 0 ? (
              <Button variant="primary" size="sm" onClick={onOpenNewTask}>
                <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>New task</span>
              </Button>
            ) : undefined
          }
        />
      ) : viewMode === 'list' ? (
        <section className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low">
                <th className="py-2.5 px-4 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Task
                </th>
                <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hidden sm:table-cell">
                  Project
                </th>
                <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hidden md:table-cell">
                  Status
                </th>
                <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Priority
                </th>
                <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hidden md:table-cell">
                  Due
                </th>
                <th className="py-2.5 px-4 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                  Assignee
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {filteredTasks.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-10 px-4 text-center font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  >
                    No tasks match your current filters.
                  </td>
                </tr>
              ) : (
                filteredTasks.map((task) => {
                  const isDone = task.status === 'Completed';
                  const isOverdue = !isDone && (task.dueDate < todayIso || task.priority === 'Overdue');
                  const assignee = getMember(task.assigneeId);

                  return (
                    <tr
                      key={task.id}
                      className="hover:bg-light-surface-container-low/50 dark:hover:bg-dark-surface-container-low/50 transition-colors"
                    >
                      <td className="py-2.5 px-4">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <input
                            type="checkbox"
                            checked={isDone}
                            onChange={() => onToggleTaskComplete(task)}
                            aria-label={`Select ${task.title}`}
                            className="w-4 h-4 rounded-sm border-light-outline dark:border-dark-outline accent-brand-indigo cursor-pointer shrink-0"
                          />
                          <span className="hidden lg:inline font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums shrink-0">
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
                      </td>
                      <td className="py-2.5 px-3 hidden sm:table-cell font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                        {getProjectName(task.projectId)}
                      </td>
                      <td className="py-2.5 px-3 hidden md:table-cell">
                        <select
                          aria-label={`Status for ${task.title}`}
                          value={task.status}
                          onChange={(e) => onMoveTaskStatus(task.id, e.target.value as TaskStatus)}
                          className="h-7 rounded-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-2 font-label text-label-md text-light-on-surface dark:text-dark-on-surface focus:border-brand-indigo focus:outline-none cursor-pointer"
                        >
                          <option value="To Do">To Do</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </td>
                      <td className="py-2.5 px-3">
                        <PriorityBadge priority={task.priority} status={task.status} doneLabel="Done" />
                      </td>
                      <td
                        className={`py-2.5 px-3 hidden md:table-cell font-caption text-caption tabular-nums whitespace-nowrap ${
                          isOverdue
                            ? 'text-light-danger dark:text-dark-danger'
                            : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                        }`}
                      >
                        {formatShortDate(task.dueDate)}
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        {assignee && (
                          <span className="inline-flex justify-end">
                            <Avatar src={assignee.avatar} name={assignee.name} size="xs" />
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </section>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
          {COLUMNS.map((colStatus) => {
            const colTasks = filteredTasks.filter((t) => t.status === colStatus);
            const isOver = dropColumn === colStatus;
            return (
              <div
                key={colStatus}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDropColumn(colStatus);
                }}
                onDragLeave={() => setDropColumn(null)}
                onDrop={(e) => handleDrop(e, colStatus)}
                className={`rounded-md bg-light-surface-container-low/70 dark:bg-dark-surface-container-low/70 border p-3 flex flex-col gap-2.5 min-h-64 transition-colors ${
                  isOver
                    ? 'border-brand-indigo ring-2 ring-brand-indigo/20'
                    : 'border-light-outline-variant dark:border-dark-outline-variant'
                }`}
              >
                <div className="flex items-center justify-between px-1">
                  <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    {colStatus}
                  </span>
                  <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {colTasks.length}
                  </span>
                </div>

                {colTasks.length === 0 ? (
                  <div className="rounded-sm border border-dashed border-light-outline-variant dark:border-dark-outline-variant p-5 text-center font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Drop a task here
                  </div>
                ) : (
                  colTasks.map((task) => {
                    const assignee = getMember(task.assigneeId);
                    return (
                      <div
                        key={task.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, task.id)}
                        onClick={() => onOpenTask(task)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onOpenTask(task);
                          }
                        }}
                        className="rounded-sm bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-3 hover:border-light-outline dark:hover:border-dark-outline transition-colors flex flex-col gap-2 cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <PriorityBadge priority={task.priority} status={task.status} doneLabel="Done" />
                          <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                            {task.code}
                          </span>
                        </div>
                        <p className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                          {task.title}
                        </p>
                        <div className="flex items-center justify-between pt-1">
                          <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                            {formatShortDate(task.dueDate)}
                          </span>
                          {assignee && <Avatar src={assignee.avatar} name={assignee.name} size="xs" />}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            );
          })}
        </section>
      )}
    </main>
  );
}
