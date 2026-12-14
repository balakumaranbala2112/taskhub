import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { getTodayIso } from '../../lib/format';
import type { ProjectItem, TaskPriority, TaskStatus, TeamMember } from '../../types';

interface NewTaskModalProps {
  open: boolean;
  projects: ProjectItem[];
  team: TeamMember[];
  currentUserId: string;
  defaultProjectId?: string;
  defaultDueDate?: string;
  onClose: () => void;
  onSubmit: (input: {
    title: string;
    description: string;
    projectId: string;
    status: TaskStatus;
    priority: TaskPriority;
    dueDate: string;
    assigneeId: string;
  }) => Promise<void>;
}

export function NewTaskModal({
  open,
  projects,
  team,
  currentUserId,
  defaultProjectId,
  defaultDueDate,
  onClose,
  onSubmit,
}: NewTaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectId, setProjectId] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('Medium');
  const [status, setStatus] = useState<TaskStatus>('To Do');
  const [dueDate, setDueDate] = useState(getTodayIso());
  const [assigneeId, setAssigneeId] = useState(currentUserId);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setTitle('');
      setDescription('');
      setProjectId(defaultProjectId || projects[0]?.id || '');
      setPriority('Medium');
      setStatus('To Do');
      setDueDate(defaultDueDate || getTodayIso());
      setAssigneeId(team.find((m) => m.id === currentUserId)?.id || team[0]?.id || currentUserId);
      setError('');
    }
  }, [open, defaultProjectId, defaultDueDate, projects, team, currentUserId]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    if (!title.trim()) {
      setError('Please enter a task title.');
      return;
    }
    const targetProject = projectId || projects[0]?.id;
    if (!targetProject) {
      setError('Create a project first before adding a task.');
      return;
    }
    if (!dueDate) {
      setError('Please choose a valid due date.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        projectId: targetProject,
        status,
        priority,
        dueDate,
        assigneeId,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create task.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="New task"
      description="Add an actionable work item to one of your projects."
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
        {error && (
          <div
            role="alert"
            className="px-3 py-2 rounded-sm border border-light-danger/30 bg-light-danger-container dark:bg-dark-danger-container text-light-on-danger-container dark:text-dark-on-danger-container font-label text-label-md"
          >
            {error}
          </div>
        )}

        <label className="flex flex-col gap-1">
          <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
            Task title
          </span>
          <input
            type="text"
            required
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Finalize API validation rules"
            className="w-full h-9 rounded-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-3 font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-brand-indigo focus:ring-2 focus:ring-brand-indigo/20 focus:outline-none"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
            Description
          </span>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional scope or acceptance criteria..."
            className="w-full rounded-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-brand-indigo focus:ring-2 focus:ring-brand-indigo/20 focus:outline-none resize-none"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Project
            </span>
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              disabled={projects.length === 0}
              className="w-full h-9 rounded-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-2.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-brand-indigo focus:outline-none"
            >
              {projects.length === 0 ? (
                <option value="">No projects available</option>
              ) : (
                projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))
              )}
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Assignee
            </span>
            <select
              value={assigneeId}
              onChange={(e) => setAssigneeId(e.target.value)}
              className="w-full h-9 rounded-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-2.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-brand-indigo focus:outline-none"
            >
              {team.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Priority
            </span>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              className="w-full h-9 rounded-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-2.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-brand-indigo focus:outline-none"
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
              <option value="Overdue">Overdue</option>
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Due date
            </span>
            <input
              type="date"
              required
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full h-9 rounded-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-2.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-brand-indigo focus:outline-none"
            />
          </label>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={submitting} disabled={projects.length === 0}>
            {submitting ? 'Creating...' : 'Create task'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
