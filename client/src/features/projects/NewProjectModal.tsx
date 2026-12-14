import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { getTodayIso } from '../../lib/format';
import type { ProjectItem, ProjectStatus, TeamMember } from '../../types';

interface NewProjectModalProps {
  open: boolean;
  project?: ProjectItem | null;
  team: TeamMember[];
  currentUserId: string;
  onClose: () => void;
  onSubmit: (
    input: {
      name: string;
      description: string;
      status: ProjectStatus;
      dueDate: string;
      memberIds: string[];
    },
    projectId?: string
  ) => Promise<void>;
}

const INPUT_CLASS =
  'w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-brand-indigo focus:ring-2 focus:ring-brand-indigo/15 focus:outline-none';

export function NewProjectModal({
  open,
  project,
  team,
  currentUserId,
  onClose,
  onSubmit,
}: NewProjectModalProps) {
  const isEditing = Boolean(project);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<ProjectStatus>('On track');
  const [dueDate, setDueDate] = useState(getTodayIso());
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (project) {
      setName(project.name);
      setDescription(project.description);
      setStatus(project.status);
      setDueDate(project.dueDate || getTodayIso());
      setSelectedMembers(
        project.memberIds.length > 0 ? project.memberIds : currentUserId ? [currentUserId] : []
      );
    } else {
      const defaultDate = new Date();
      defaultDate.setDate(defaultDate.getDate() + 14);
      const y = defaultDate.getFullYear();
      const m = String(defaultDate.getMonth() + 1).padStart(2, '0');
      const d = String(defaultDate.getDate()).padStart(2, '0');
      setName('');
      setDescription('');
      setStatus('On track');
      setDueDate(`${y}-${m}-${d}`);
      const defaults = team.slice(0, 2).map((member) => member.id);
      setSelectedMembers(defaults.length > 0 ? defaults : currentUserId ? [currentUserId] : []);
    }
    setError('');
  }, [open, project, team, currentUserId]);

  const toggleMember = (id: string) => {
    setSelectedMembers((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((x) => x !== id) : prev) : [...prev, id]
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError('Project name must be at least 2 characters.');
      return;
    }
    if (!dueDate) {
      setError('Target date is required.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const memberIds =
        selectedMembers.length > 0
          ? selectedMembers
          : currentUserId
            ? [currentUserId]
            : team.slice(0, 1).map((m) => m.id);
      await onSubmit(
        {
          name: name.trim(),
          description: description.trim(),
          status,
          dueDate,
          memberIds,
        },
        project?.id
      );
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isEditing
            ? 'Failed to update project.'
            : 'Failed to create project.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit project' : 'New project'}
      description={
        isEditing
          ? 'Update milestones, status, and team members for this project.'
          : 'Create a project to group related tasks and track progress.'
      }
      maxWidthClass="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {error && (
          <div className="px-3 py-2 rounded bg-light-danger-container dark:bg-dark-danger-container text-light-on-danger-container dark:text-dark-on-danger-container font-label text-label-md">
            {error}
          </div>
        )}

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
            Project name
          </span>
          <input
            type="text"
            required
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Mobile Sync Engine"
            className={INPUT_CLASS}
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
            Summary
          </span>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Goals and deliverables for this initiative..."
            className={`${INPUT_CLASS} resize-none`}
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Status
            </span>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ProjectStatus)}
              className={INPUT_CLASS}
            >
              <option value="On track">On track</option>
              <option value="In review">In review</option>
              <option value="At risk">At risk</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Target date
            </span>
            <input
              type="date"
              required
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className={INPUT_CLASS}
            />
          </label>
        </div>

        {team.length > 1 && (
          <div className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Team members
            </span>
            <div className="flex flex-wrap gap-2">
              {team.map((m) => {
                const active = selectedMembers.includes(m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => toggleMember(m.id)}
                    className={`px-3 py-1.5 rounded border font-label text-label-md transition-colors cursor-pointer ${
                      active
                        ? 'border-brand-indigo bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                        : 'border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {m.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={submitting}>
            {isEditing ? 'Save project' : 'Create project'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
