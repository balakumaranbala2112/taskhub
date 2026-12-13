import { useEffect, useState, type FormEvent } from 'react';
import { Check, Moon, Plus, Sun, Trash2, X } from 'lucide-react';
import { Avatar } from '../../components/ui/Avatar';
import { PriorityBadge } from '../../components/ui/StatusBadge';
import { formatFullDate, formatRelativeTime } from '../../lib/format';
import type {
  ProjectItem,
  Subtask,
  TaskItem,
  TaskPriority,
  TaskStatus,
  TeamMember,
} from '../../types';

interface TaskDetailDrawerProps {
  task: TaskItem | null;
  projects: ProjectItem[];
  team: TeamMember[];
  isDark: boolean;
  onToggleTheme: () => void;
  onClose: () => void;
  onUpdateTask: (
    taskId: string,
    patch: {
      title?: string;
      description?: string;
      projectId?: string;
      status?: TaskStatus;
      priority?: TaskPriority;
      dueDate?: string;
      assigneeId?: string;
      subtasks?: Subtask[];
    }
  ) => Promise<void>;
  onAddComment: (taskId: string, text: string) => Promise<void>;
  onDeleteTask: (taskId: string) => Promise<void>;
}

export function TaskDetailDrawer({
  task,
  projects,
  team,
  isDark,
  onToggleTheme,
  onClose,
  onUpdateTask,
  onAddComment,
  onDeleteTask,
}: TaskDetailDrawerProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [newSubtask, setNewSubtask] = useState('');
  const [commentText, setCommentText] = useState('');
  const [postingComment, setPostingComment] = useState(false);

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description);
    }
  }, [task]);

  useEffect(() => {
    if (!task) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [task, onClose]);

  if (!task) return null;

  const project = projects.find((p) => p.id === task.projectId);
  const assignee = team.find((m) => m.id === task.assigneeId) ?? team[0];
  const completedSubtasks = task.subtasks.filter((s) => s.completed).length;
  const isCompleted = task.status === 'Completed';

  const handleTitleBlur = () => {
    const trimmed = title.trim();
    if (trimmed && trimmed !== task.title) {
      void onUpdateTask(task.id, { title: trimmed });
    } else {
      setTitle(task.title);
    }
  };

  const handleDescriptionBlur = () => {
    const trimmed = description.trim();
    if (trimmed !== task.description) {
      void onUpdateTask(task.id, { description: trimmed });
    }
  };

  const handleToggleComplete = () => {
    const nextStatus: TaskStatus = isCompleted ? 'In Progress' : 'Completed';
    void onUpdateTask(task.id, { status: nextStatus });
  };

  const handleToggleSubtask = (subtaskId: string) => {
    const nextSubtasks = task.subtasks.map((s) =>
      s.id === subtaskId ? { ...s, completed: !s.completed } : s
    );
    void onUpdateTask(task.id, { subtasks: nextSubtasks });
  };

  const handleAddSubtask = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newSubtask.trim();
    if (!trimmed) return;
    const nextSubtasks: Subtask[] = [
      ...task.subtasks,
      { id: `st-${Date.now()}`, title: trimmed, completed: false },
    ];
    setNewSubtask('');
    void onUpdateTask(task.id, { subtasks: nextSubtasks });
  };

  const handleRemoveSubtask = (subtaskId: string) => {
    const nextSubtasks = task.subtasks.filter((s) => s.id !== subtaskId);
    void onUpdateTask(task.id, { subtasks: nextSubtasks });
  };

  const handleCommentSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed || postingComment) return;
    setPostingComment(true);
    try {
      await onAddComment(task.id, trimmed);
      setCommentText('');
    } finally {
      setPostingComment(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Task details">
      {/* Dimmed Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-light-on-surface/35 dark:bg-dark-background/70 transition-opacity"
      />

      {/* Slide-Over Panel */}
      <section className="relative z-10 w-full max-w-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-l border-light-outline-variant dark:border-dark-outline-variant shadow-2xl flex flex-col justify-between h-full overflow-y-auto">
        <div className="flex flex-col">
          {/* Drawer Header */}
          <div className="px-gutter-lg py-4 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-sm sticky top-0 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest z-10">
            <div className="flex items-center gap-gutter-sm min-w-0">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                {project?.name ?? 'Workspace'} · {task.code}
              </span>
            </div>
            <div className="flex items-center gap-gutter-sm shrink-0">
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label="Toggle light or dark mode"
                className="inline-flex items-center justify-center w-8 h-8 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface cursor-pointer"
              >
                {isDark ? <Sun className="w-4 h-4" strokeWidth={1.5} /> : <Moon className="w-4 h-4" strokeWidth={1.5} />}
              </button>

              <button
                type="button"
                onClick={handleToggleComplete}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border transition-colors whitespace-nowrap cursor-pointer ${
                  isCompleted
                    ? 'border-brand-emerald/40 bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container'
                    : 'border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface hover:bg-light-success-container dark:hover:bg-dark-success-container'
                }`}
              >
                <Check className="w-3.5 h-3.5 text-brand-emerald" strokeWidth={2} />
                <span className="font-label text-label-md">
                  {isCompleted ? 'Completed' : 'Mark complete'}
                </span>
              </button>

              <button
                type="button"
                onClick={async () => {
                  await onDeleteTask(task.id);
                  onClose();
                }}
                aria-label="Delete task"
                title="Delete task"
                className="inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-danger dark:hover:text-dark-danger hover:bg-light-danger-container/50 dark:hover:bg-dark-danger-container/50 transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" strokeWidth={1.5} />
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close drawer"
                className="inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low cursor-pointer"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>

          {/* Drawer Body */}
          <div className="p-gutter-lg flex flex-col gap-gutter-lg">
            {/* Editable Title */}
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={handleTitleBlur}
              onKeyDown={(e) => {
                if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
              }}
              aria-label="Task title"
              className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface bg-transparent border border-transparent hover:border-light-outline-variant dark:hover:border-dark-outline-variant focus:border-brand-indigo rounded px-1 -mx-1 py-0.5 focus:outline-none"
            />

            {/* Metadata Grid */}
            <div className="grid grid-cols-2 gap-gutter-md p-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
              <div className="flex flex-col gap-1">
                <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Assignee
                </span>
                <div className="flex items-center gap-2">
                  {assignee && <Avatar src={assignee.avatar} name={assignee.name} size="xs" />}
                  <select
                    aria-label="Task assignee"
                    value={task.assigneeId}
                    onChange={(e) => void onUpdateTask(task.id, { assigneeId: e.target.value })}
                    className="bg-transparent font-label text-label-md text-light-on-surface dark:text-dark-on-surface focus:outline-none cursor-pointer pr-1"
                  >
                    {team.map((m) => (
                      <option
                        key={m.id}
                        value={m.id}
                        className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface"
                      >
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Priority
                </span>
                <div className="flex items-center gap-2">
                  <PriorityBadge priority={task.priority} status={task.status} />
                  <select
                    aria-label="Task priority"
                    value={task.priority}
                    onChange={(e) =>
                      void onUpdateTask(task.id, { priority: e.target.value as TaskPriority })
                    }
                    className="bg-transparent font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant focus:outline-none cursor-pointer"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                    <option value="Overdue">Overdue</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Due date
                </span>
                <div className="flex items-center gap-2">
                  <input
                    type="date"
                    aria-label="Due date"
                    value={task.dueDate}
                    onChange={(e) => {
                      if (e.target.value) void onUpdateTask(task.id, { dueDate: e.target.value });
                    }}
                    className="bg-transparent font-label text-label-md text-light-on-surface dark:text-dark-on-surface tabular-nums focus:outline-none cursor-pointer"
                  />
                  <span className="sr-only">{formatFullDate(task.dueDate)}</span>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Status
                </span>
                <select
                  aria-label="Task status"
                  value={task.status}
                  onChange={(e) =>
                    void onUpdateTask(task.id, { status: e.target.value as TaskStatus })
                  }
                  className="bg-transparent font-label text-label-md text-light-primary dark:text-dark-primary focus:outline-none cursor-pointer w-fit"
                >
                  <option value="To Do">To Do</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            </div>

            {/* Description */}
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Description
              </h2>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                onBlur={handleDescriptionBlur}
                placeholder="Add implementation notes, scope, or acceptance criteria..."
                className="w-full rounded border border-transparent hover:border-light-outline-variant dark:hover:border-dark-outline-variant focus:border-brand-indigo bg-transparent focus:bg-light-surface-container-low dark:focus:bg-dark-surface-container-low p-2 -mx-2 font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant focus:text-light-on-surface dark:focus:text-dark-on-surface focus:outline-none resize-none"
              />
            </div>

            {/* Subtasks */}
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Subtasks
                </h2>
                <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {completedSubtasks} of {task.subtasks.length} completed
                </span>
              </div>

              <div className="flex flex-col gap-2">
                {task.subtasks.map((sub) => (
                  <div
                    key={sub.id}
                    className="flex items-center justify-between gap-gutter-sm p-2.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low"
                  >
                    <label className="flex items-center gap-gutter-sm flex-1 min-w-0 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={sub.completed}
                        onChange={() => handleToggleSubtask(sub.id)}
                        className="w-4 h-4 rounded border-light-outline dark:border-dark-outline accent-brand-indigo cursor-pointer shrink-0"
                      />
                      <span
                        className={`font-body text-body-md truncate ${
                          sub.completed
                            ? 'text-light-on-surface-variant dark:text-dark-on-surface-variant line-through'
                            : 'text-light-on-surface dark:text-dark-on-surface'
                        }`}
                      >
                        {sub.title}
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={() => handleRemoveSubtask(sub.id)}
                      aria-label={`Remove subtask ${sub.title}`}
                      className="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-danger dark:hover:text-dark-danger p-1 rounded cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </button>
                  </div>
                ))}

                <form onSubmit={handleAddSubtask} className="flex items-center gap-2 pt-1">
                  <input
                    type="text"
                    value={newSubtask}
                    onChange={(e) => setNewSubtask(e.target.value)}
                    placeholder="Add a subtask..."
                    className="flex-1 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low px-3 py-1.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:border-brand-indigo focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>Add</span>
                  </button>
                </form>
              </div>
            </div>

            {/* Comments / Activity */}
            <div className="flex flex-col gap-gutter-sm">
              <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Activity
              </h2>
              {task.comments.length === 0 ? (
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  No comments yet. Start the thread below.
                </p>
              ) : (
                <div className="flex flex-col gap-3">
                  {task.comments.map((comment) => (
                    <div key={comment.id} className="flex items-start gap-gutter-sm">
                      <Avatar src={comment.authorAvatar} name={comment.authorName} size="sm" />
                      <div className="flex-1 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-sm border border-light-outline-variant dark:border-dark-outline-variant">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                            {comment.authorName}
                          </span>
                          <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {formatRelativeTime(comment.createdAt)}
                          </span>
                        </div>
                        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {comment.text}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Comment Composer Footer */}
        <form
          onSubmit={handleCommentSubmit}
          className="p-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest flex items-center gap-gutter-sm sticky bottom-0"
        >
          <input
            type="text"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Write a comment..."
            className="flex-1 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:border-brand-indigo focus:ring-2 focus:ring-brand-indigo/20 focus:outline-none"
          />
          <button
            type="submit"
            disabled={postingComment || !commentText.trim()}
            className="inline-flex items-center justify-center px-gutter-md py-2 rounded bg-gradient-to-b from-brand-indigo-deep to-light-primary dark:from-brand-indigo dark:to-brand-indigo-deep text-light-on-primary shadow-sm hover:opacity-95 disabled:opacity-50 transition-opacity cursor-pointer"
          >
            <span className="font-label text-label-lg">Post</span>
          </button>
        </form>
      </section>
    </div>
  );
}
