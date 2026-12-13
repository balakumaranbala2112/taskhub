import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { ProjectStatus, TeamMember } from '../../types';

interface NewProjectModalProps {
  open: boolean;
  team: TeamMember[];
  onClose: () => void;
  onSubmit: (input: {
    name: string;
    description: string;
    status: ProjectStatus;
    dueDate: string;
    memberIds: string[];
  }) => Promise<void>;
}

export function NewProjectModal({ open, team, onClose, onSubmit }: NewProjectModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<ProjectStatus>('On track');
  const [dueDate, setDueDate] = useState('2026-12-28');
  const [selectedMembers, setSelectedMembers] = useState<string[]>(['member-alex', 'member-sofia']);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setName('');
      setDescription('');
      setStatus('On track');
      setDueDate('2026-12-28');
      setSelectedMembers(team.slice(0, 2).map((m) => m.id));
      setError('');
    }
  }, [open, team]);

  if (!open) return null;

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
    setSubmitting(true);
    setError('');
    try {
      await onSubmit({
        name: name.trim(),
        description: description.trim(),
        status,
        dueDate,
        memberIds: selectedMembers,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create project.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div onClick={onClose} className="fixed inset-0 bg-light-on-surface/40 dark:bg-dark-background/70" />
      <div className="relative z-10 w-full max-w-lg rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant shadow-xl p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            New project
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          {error && (
            <div className="px-3 py-2 rounded bg-light-danger-container dark:bg-dark-danger-container text-light-on-danger-container dark:text-dark-on-danger-container font-label text-label-md">
              {error}
            </div>
          )}

          <label className="flex flex-col gap-gutter-xs">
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
              className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-brand-indigo focus:ring-2 focus:ring-brand-indigo/20 focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Summary
            </span>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief goals and deliverables for this initiative..."
              className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-brand-indigo focus:ring-2 focus:ring-brand-indigo/20 focus:outline-none resize-none"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Status
              </span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-brand-indigo focus:outline-none"
              >
                <option value="On track">On track</option>
                <option value="In review">In review</option>
                <option value="At risk">At risk</option>
              </select>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Target date
              </span>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-brand-indigo focus:outline-none"
              />
            </label>
          </div>

          <div className="flex flex-col gap-gutter-xs">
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

          <div className="flex items-center justify-end gap-gutter-sm pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-gutter-md py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low font-label text-label-lg text-light-on-surface dark:text-dark-on-surface cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-gutter-md py-2 rounded bg-gradient-to-b from-brand-indigo-deep to-light-primary dark:from-brand-indigo dark:to-brand-indigo-deep text-light-on-primary shadow-sm hover:opacity-95 disabled:opacity-60 font-label text-label-lg cursor-pointer"
            >
              {submitting ? 'Creating...' : 'Create project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
