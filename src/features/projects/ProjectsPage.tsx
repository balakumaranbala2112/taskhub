import { FolderPlus } from 'lucide-react';
import { Avatar } from '../../components/ui/Avatar';
import { ProjectStatusBadge } from '../../components/ui/StatusBadge';
import { formatShortDate } from '../../lib/format';
import type { ProjectItem, TeamMember } from '../../types';

interface ProjectsPageProps {
  projects: ProjectItem[];
  team: TeamMember[];
  onSelectProject: (project: ProjectItem) => void;
  onOpenNewProject: () => void;
}

export function ProjectsPage({
  projects,
  team,
  onSelectProject,
  onOpenNewProject,
}: ProjectsPageProps) {
  const getMember = (id: string) => team.find((m) => m.id === id) ?? team[0];
  const circumference = 2 * Math.PI * 15;

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto p-gutter-md md:p-gutter-xl flex flex-col gap-gutter-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Projects
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {projects.length} active initiatives across design, engineering, and growth
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenNewProject}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors self-start sm:self-auto whitespace-nowrap cursor-pointer"
        >
          <FolderPlus className="w-4 h-4" strokeWidth={1.5} />
          <span className="font-label text-label-lg">New project</span>
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl text-center flex flex-col items-center gap-3">
          <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
            No projects yet
          </p>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Create your first project to organize tasks and track team milestones.
          </p>
          <button
            type="button"
            onClick={onOpenNewProject}
            className="mt-1 inline-flex items-center gap-2 px-gutter-md py-2 rounded bg-gradient-to-b from-brand-indigo-deep to-light-primary text-light-on-primary font-label text-label-lg cursor-pointer"
          >
            <FolderPlus className="w-4 h-4" />
            <span>Create project</span>
          </button>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-lg items-stretch">
          {projects.map((project) => {
            const ratio =
              project.totalTasks > 0 ? project.completedTasks / project.totalTasks : 0;
            const dashOffset = circumference * (1 - ratio);
            const ringColor =
              project.status === 'On track'
                ? 'text-brand-emerald'
                : project.status === 'In review'
                  ? 'text-brand-indigo'
                  : 'text-brand-rose';

            return (
              <button
                key={project.id}
                type="button"
                onClick={() => onSelectProject(project)}
                className="h-full text-left rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all duration-card-lift flex flex-col justify-between gap-gutter-lg cursor-pointer"
              >
                <div className="flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between gap-2">
                    <ProjectStatusBadge status={project.status} />
                    <span
                      className={`font-caption text-caption tabular-nums ${
                        project.status === 'At risk'
                          ? 'text-light-danger dark:text-dark-danger'
                          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    >
                      Due {formatShortDate(project.dueDate)}
                    </span>
                  </div>
                  <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    {project.name}
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                    {project.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant w-full">
                  <div className="flex items-center gap-gutter-sm">
                    <svg className="w-9 h-9 -rotate-90 shrink-0" viewBox="0 0 36 36">
                      <circle
                        cx="18"
                        cy="18"
                        r="15"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        className="text-light-surface-container dark:text-dark-surface-container"
                      />
                      <circle
                        cx="18"
                        cy="18"
                        r="15"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeDasharray={circumference.toFixed(1)}
                        strokeDashoffset={dashOffset.toFixed(1)}
                        strokeLinecap="round"
                        className={ringColor}
                      />
                    </svg>
                    <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                      {project.completedTasks} / {project.totalTasks} tasks
                    </span>
                  </div>
                  <div className="flex -space-x-2 shrink-0">
                    {project.memberIds.slice(0, 3).map((mid) => {
                      const m = getMember(mid);
                      return m ? (
                        <Avatar key={mid} src={m.avatar} name={m.name} size="sm" ring />
                      ) : null;
                    })}
                  </div>
                </div>
              </button>
            );
          })}
        </section>
      )}
    </main>
  );
}
