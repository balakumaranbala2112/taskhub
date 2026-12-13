import { useState, type DragEvent } from 'react';
import { Kanban, List, X } from 'lucide-react';
import { Avatar } from '../../components/ui/Avatar';
import { PriorityBadge } from '../../components/ui/StatusBadge';
import { formatShortDate } from '../../lib/format';
import type { ProjectItem, TaskItem, TaskStatus, TeamMember } from '../../types';

interface MyTasksPageProps {
  tasks: TaskItem[];
  projects: ProjectItem[];
  team: TeamMember[];
  projectFilterId: string | null;
  onClearProjectFilter: () => void;
  onToggleTaskComplete: (task: TaskItem) => void;
  onMoveTaskStatus: (taskId: string, status: TaskStatus) => void;
  onOpenTask: (task: TaskItem) => void;
}

const COLUMNS: TaskStatus[] = ['To Do', 'In Progress', 'Completed'];

export function MyTasksPage({
  tasks,
  projects,
  team,
  projectFilterId,
  onClearProjectFilter,
  onToggleTaskComplete,
  onMoveTaskStatus,
  onOpenTask,
}: MyTasksPageProps) {
  const [viewMode, setViewMode] = useState<'list' | 'board'>('list');
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dropColumn, setDropColumn] = useState<TaskStatus | null>(null);

  const filteredTasks = projectFilterId
    ? tasks.filter((t) => t.projectId === projectFilterId)
    : tasks;

  const activeCount = filteredTasks.filter((t) => t.status !== 'Completed').length;
  const activeProject = projectFilterId ? projects.find((p) => p.id === projectFilterId) : null;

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

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto p-gutter-md md:p-gutter-xl flex flex-col gap-gutter-lg">
      {/* Title & View Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
              My Tasks
            </h1>
            {activeProject && (
              <button
                type="button"
                onClick={onClearProjectFilter}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-md cursor-pointer"
              >
                <span>{activeProject.name}</span>
                <X className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
            )}
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {activeCount} active tasks assigned to you across {projects.length} projects
          </p>
        </div>

        <div className="flex items-center gap-gutter-sm">
          {/* List / Board Toggle */}
          <div
            className="inline-flex p-1 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant"
            role="tablist"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'list'}
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded font-label text-label-md transition-colors cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface shadow-sm'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              <List className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>List</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'board'}
              onClick={() => setViewMode('board')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded font-label text-label-md transition-colors cursor-pointer ${
                viewMode === 'board'
                  ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface shadow-sm'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              <Kanban className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Board</span>
            </button>
          </div>
        </div>
      </div>

      {/* List View */}
      {viewMode === 'list' ? (
        <section className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low">
                <th className="py-3 px-gutter-md font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Task
                </th>
                <th className="py-3 px-gutter-md font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hidden sm:table-cell">
                  Project
                </th>
                <th className="py-3 px-gutter-md font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Priority
                </th>
                <th className="py-3 px-gutter-md font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hidden md:table-cell">
                  Due date
                </th>
                <th className="py-3 px-gutter-md font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                  Assignee
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {filteredTasks.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-10 px-gutter-md text-center font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  >
                    No tasks found for this filter.
                  </td>
                </tr>
              ) : (
                filteredTasks.map((task) => {
                  const isDone = task.status === 'Completed';
                  const assignee = getMember(task.assigneeId);
                  return (
                    <tr
                      key={task.id}
                      className="hover:bg-light-surface-container-low/60 dark:hover:bg-dark-surface-container-low/60 transition-colors"
                    >
                      <td className="py-3.5 px-gutter-md">
                        <div className="flex items-center gap-gutter-sm">
                          <input
                            type="checkbox"
                            checked={isDone}
                            onChange={() => onToggleTaskComplete(task)}
                            aria-label={`Select ${task.title}`}
                            className="w-4 h-4 rounded border-light-outline dark:border-dark-outline accent-brand-indigo cursor-pointer shrink-0"
                          />
                          <button
                            type="button"
                            onClick={() => onOpenTask(task)}
                            className={`text-left font-label text-label-lg hover:text-light-primary dark:hover:text-dark-primary cursor-pointer ${
                              isDone
                                ? 'text-light-on-surface-variant dark:text-dark-on-surface-variant line-through'
                                : 'text-light-on-surface dark:text-dark-on-surface'
                            }`}
                          >
                            {task.title}
                          </button>
                        </div>
                      </td>
                      <td className="py-3.5 px-gutter-md hidden sm:table-cell font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {getProjectName(task.projectId)}
                      </td>
                      <td className="py-3.5 px-gutter-md">
                        <PriorityBadge
                          priority={task.priority}
                          status={task.status}
                          doneLabel="Completed"
                        />
                      </td>
                      <td
                        className={`py-3.5 px-gutter-md hidden md:table-cell font-caption text-caption tabular-nums ${
                          task.priority === 'Overdue' && !isDone
                            ? 'text-light-danger dark:text-dark-danger'
                            : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                        }`}
                      >
                        {formatShortDate(task.dueDate)}
                      </td>
                      <td className="py-3.5 px-gutter-md text-right">
                        {assignee && (
                          <span className="inline-flex justify-end">
                            <Avatar src={assignee.avatar} name={assignee.name} size="sm" />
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
        /* Kanban Board View */
        <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-start">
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
                className={`rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border p-gutter-md flex flex-col gap-gutter-sm min-h-64 transition-colors ${
                  isOver
                    ? 'border-brand-indigo ring-2 ring-brand-indigo/20'
                    : 'border-light-outline-variant dark:border-dark-outline-variant'
                }`}
              >
                <div className="flex items-center justify-between px-1">
                  <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    {colStatus}
                  </span>
                  <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {colTasks.length}
                  </span>
                </div>

                {colTasks.length === 0 ? (
                  <div className="rounded-md border border-dashed border-light-outline-variant dark:border-dark-outline-variant p-gutter-md text-center font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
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
                        className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all duration-card-lift flex flex-col gap-gutter-sm cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <PriorityBadge
                            priority={task.priority}
                            status={task.status}
                            doneLabel="Done"
                          />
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
                          {assignee && (
                            <Avatar src={assignee.avatar} name={assignee.name} size="xs" />
                          )}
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
