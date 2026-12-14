import { useMemo, useState } from 'react';
import { ArrowRight, FolderKanban, FolderPlus, Pencil, Trash2 } from 'lucide-react';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';
import { ProjectStatusBadge } from '../../components/ui/StatusBadge';
import { formatShortDate } from '../../lib/format';
import type { ProjectItem, ProjectStatus, TeamMember } from '../../types';

interface ProjectsPageProps {
  projects: ProjectItem[];
  team: TeamMember[];
  onSelectProject: (project: ProjectItem) => void;
  onOpenNewProject: () => void;
  onEditProject: (project: ProjectItem) => void;
  onDeleteProject: (projectId: string) => Promise<void>;
}

const STATUS_FILTERS: Array<'All' | ProjectStatus> = ['All', 'On track', 'In review', 'At risk'];

export function ProjectsPage({
  projects,
  team,
  onSelectProject,
  onOpenNewProject,
  onEditProject,
  onDeleteProject,
}: ProjectsPageProps) {
  const [statusFilter, setStatusFilter] = useState<'All' | ProjectStatus>('All');
  const [deleteTarget, setDeleteTarget] = useState<ProjectItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const memberMap = useMemo(() => new Map(team.map((m) => [m.id, m])), [team]);

  const filteredProjects = useMemo(() => {
    if (statusFilter === 'All') return projects;
    return projects.filter((p) => p.status === statusFilter);
  }, [projects, statusFilter]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await onDeleteProject(deleteTarget.id);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Projects
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            {projects.length === 0
              ? 'Organize tasks into tracked initiatives and delivery milestones'
              : `${projects.length} ${projects.length === 1 ? 'project' : 'projects'} in this workspace`}
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          onClick={onOpenNewProject}
          className="self-start sm:self-auto"
        >
          <FolderPlus className="w-4 h-4" strokeWidth={1.75} />
          <span>New project</span>
        </Button>
      </div>

      {projects.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 border-b border-light-outline-variant dark:border-dark-outline-variant pb-3">
          {STATUS_FILTERS.map((status) => {
            const count =
              status === 'All'
                ? projects.length
                : projects.filter((p) => p.status === status).length;
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded font-label text-label-md transition-colors cursor-pointer ${
                  active
                    ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low'
                }`}
              >
                <span>{status}</span>
                <span className="font-caption text-caption tabular-nums opacity-75">{count}</span>
              </button>
            );
          })}
        </div>
      )}

      {projects.length === 0 ? (
        <EmptyState
          icon={<FolderKanban className="w-5 h-5" strokeWidth={1.5} />}
          title="No projects yet"
          description="Create your first project to group tasks, set a target date, and track completion progress."
          action={
            <Button variant="primary" size="md" onClick={onOpenNewProject}>
              <FolderPlus className="w-4 h-4" strokeWidth={1.75} />
              <span>Create project</span>
            </Button>
          }
        />
      ) : filteredProjects.length === 0 ? (
        <EmptyState
          compact
          icon={<FolderKanban className="w-5 h-5" strokeWidth={1.5} />}
          title={`No ${statusFilter.toLowerCase()} projects`}
          description="Try switching the status filter or creating a new project."
          action={
            <Button variant="secondary" size="sm" onClick={() => setStatusFilter('All')}>
              Show all projects
            </Button>
          }
        />
      ) : (
        <section className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant divide-y divide-light-outline-variant dark:divide-dark-outline-variant overflow-hidden">
          {filteredProjects.map((project) => {
            const pct =
              project.totalTasks > 0
                ? Math.round((project.completedTasks / project.totalTasks) * 100)
                : 0;
            const barColor =
              project.status === 'On track'
                ? 'bg-brand-emerald'
                : project.status === 'In review'
                  ? 'bg-brand-indigo'
                  : 'bg-brand-rose';

            return (
              <div
                key={project.id}
                className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-light-surface-container-low/60 dark:hover:bg-dark-surface-container-low/50 transition-colors"
              >
                <div className="min-w-0 flex-1 flex flex-col gap-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onSelectProject(project)}
                      className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface hover:text-light-primary dark:hover:text-dark-primary transition-colors text-left cursor-pointer"
                    >
                      {project.name}
                    </button>
                    <ProjectStatusBadge status={project.status} />
                  </div>
                  {project.description && (
                    <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-2 max-w-2xl">
                      {project.description}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap sm:flex-nowrap items-center gap-4 lg:gap-6 shrink-0">
                  <div className="w-36 flex flex-col gap-1">
                    <div className="flex items-center justify-between font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      <span>
                        {project.completedTasks}/{project.totalTasks} tasks
                      </span>
                      <span>{pct}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${barColor}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <span
                    className={`w-24 font-caption text-caption tabular-nums ${
                      project.status === 'At risk'
                        ? 'text-light-danger dark:text-dark-danger'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    Due {formatShortDate(project.dueDate)}
                  </span>

                  <div className="flex -space-x-1.5 min-w-14">
                    {project.memberIds.slice(0, 3).map((mid) => {
                      const member = memberMap.get(mid);
                      return member ? (
                        <Avatar key={mid} src={member.avatar} name={member.name} size="sm" ring />
                      ) : null;
                    })}
                  </div>

                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onEditProject(project)}
                      aria-label={`Edit ${project.name}`}
                    >
                      <Pencil className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteTarget(project)}
                      aria-label={`Delete ${project.name}`}
                      className="text-light-on-surface-variant hover:text-light-danger dark:text-dark-on-surface-variant dark:hover:text-dark-danger"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => onSelectProject(project)}
                    >
                      <span>Tasks</span>
                      <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </section>
      )}

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        title="Delete project?"
        description={
          deleteTarget
            ? `This will permanently delete "${deleteTarget.name}" and its ${deleteTarget.totalTasks} associated ${deleteTarget.totalTasks === 1 ? 'task' : 'tasks'}.`
            : undefined
        }
        maxWidthClass="max-w-md"
      >
        <div className="flex items-center justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="secondary"
            disabled={deleting}
            onClick={() => setDeleteTarget(null)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="danger"
            loading={deleting}
            onClick={() => void handleConfirmDelete()}
          >
            Delete project
          </Button>
        </div>
      </Modal>
    </main>
  );
}
