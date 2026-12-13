import { useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  Calendar,
  CheckCircle2,
  Clock,
  FolderKanban,
  LayoutDashboard,
  Moon,
  Plus,
  Search,
  Settings,
  Sun,
} from 'lucide-react';
import { PriorityBadge } from '../../components/ui/StatusBadge';
import type { ProjectItem, RouteView, SearchResults, TaskItem } from '../../types';
import { searchService } from './searchService';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onSelectTask: (task: TaskItem) => void;
  onSelectProject: (project: ProjectItem) => void;
  onNavigate: (route: RouteView) => void;
  onCreateTask: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

export function CommandPalette({
  open,
  onClose,
  onSelectTask,
  onSelectProject,
  onNavigate,
  onCreateTask,
  isDark,
  onToggleTheme,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResults>({
    tasks: [],
    projects: [],
    recentSearches: [],
  });
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }
    setTimeout(() => inputRef.current?.focus(), 20);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await searchService.search(query, false);
        if (active) setResults(res);
      } catch {
        // ignore transient search errors
      } finally {
        if (active) setLoading(false);
      }
    }, 100);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [open, query]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.shiftKey && (e.key === 'C' || e.key === 'c') && document.activeElement !== inputRef.current) {
        e.preventDefault();
        onClose();
        onCreateTask();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose, onCreateTask]);

  if (!open) return null;

  const commitSearch = (q: string) => {
    if (q.trim()) {
      void searchService.search(q.trim(), true).catch(() => {});
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-light-on-surface/40 dark:bg-dark-background/70"
      />
      <div className="relative z-10 w-full max-w-xl rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant shadow-2xl overflow-hidden">
        {/* Search Input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
          <Search
            className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
            strokeWidth={1.5}
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tasks, projects, or jump to a view..."
            className="flex-1 bg-transparent font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:outline-none"
          />
          <kbd className="px-1.5 py-0.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
            ESC
          </kbd>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2 flex flex-col gap-3">
          {/* Quick Actions */}
          <div className="flex flex-col gap-0.5">
            <span className="px-2.5 py-1 font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Quick actions
            </span>
            <button
              type="button"
              onClick={() => {
                onClose();
                onCreateTask();
              }}
              className="flex items-center justify-between px-2.5 py-2 rounded hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low text-left transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2.5 font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                <Plus className="w-4 h-4 text-brand-indigo" strokeWidth={1.75} />
                Create new task
              </span>
              <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Shift+C
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                onToggleTheme();
                onClose();
              }}
              className="flex items-center justify-between px-2.5 py-2 rounded hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low text-left transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2.5 font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                {isDark ? (
                  <Sun className="w-4 h-4 text-brand-amber" strokeWidth={1.5} />
                ) : (
                  <Moon className="w-4 h-4 text-brand-indigo" strokeWidth={1.5} />
                )}
                Switch to {isDark ? 'light' : 'dark'} mode
              </span>
            </button>
          </div>

          {/* Redis Recent Searches */}
          {!query && results.recentSearches.length > 0 && (
            <div className="flex flex-col gap-0.5">
              <span className="px-2.5 py-1 font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Recent searches
              </span>
              <div className="flex flex-wrap gap-1.5 px-2.5 py-1">
                {results.recentSearches.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setQuery(item)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low font-caption text-caption text-light-on-surface dark:text-dark-on-surface hover:border-brand-indigo cursor-pointer"
                  >
                    <Clock className="w-3 h-3 text-light-on-surface-variant dark:text-dark-on-surface-variant" />
                    {item}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Tasks */}
          <div className="flex flex-col gap-0.5">
            <span className="px-2.5 py-1 font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Tasks {loading ? '· Searching...' : ''}
            </span>
            {results.tasks.length === 0 ? (
              <p className="px-2.5 py-2 font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                No matching tasks found.
              </p>
            ) : (
              results.tasks.map((task) => (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => {
                    commitSearch(query || task.title);
                    onSelectTask(task);
                    onClose();
                  }}
                  className="flex items-center justify-between gap-3 px-2.5 py-2 rounded hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low text-left transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <CheckCircle2
                      className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                      strokeWidth={1.5}
                    />
                    <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums shrink-0">
                      {task.code}
                    </span>
                    <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface truncate">
                      {task.title}
                    </span>
                  </span>
                  <PriorityBadge priority={task.priority} status={task.status} />
                </button>
              ))
            )}
          </div>

          {/* Projects */}
          {results.projects.length > 0 && (
            <div className="flex flex-col gap-0.5">
              <span className="px-2.5 py-1 font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Projects
              </span>
              {results.projects.map((project) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => {
                    commitSearch(query || project.name);
                    onSelectProject(project);
                    onClose();
                  }}
                  className="flex items-center justify-between gap-3 px-2.5 py-2 rounded hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low text-left transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <FolderKanban className="w-4 h-4 text-brand-indigo shrink-0" strokeWidth={1.5} />
                    <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface truncate">
                      {project.name}
                    </span>
                  </span>
                  <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {project.status}
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Navigation Jump */}
          {!query && (
            <div className="flex flex-col gap-0.5">
              <span className="px-2.5 py-1 font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Jump to view
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1 px-1">
                {(
                  [
                    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
                    { id: 'tasks', label: 'My Tasks', icon: CheckCircle2 },
                    { id: 'projects', label: 'Projects', icon: FolderKanban },
                    { id: 'calendar', label: 'Calendar', icon: Calendar },
                    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
                    { id: 'settings', label: 'Settings', icon: Settings },
                  ] as const
                ).map((nav) => {
                  const Icon = nav.icon;
                  return (
                    <button
                      key={nav.id}
                      type="button"
                      onClick={() => {
                        onNavigate(nav.id);
                        onClose();
                      }}
                      className="flex items-center gap-2 px-2.5 py-1.5 rounded hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low font-label text-label-md text-light-on-surface dark:text-dark-on-surface cursor-pointer"
                    >
                      <Icon className="w-3.5 h-3.5 text-light-on-surface-variant dark:text-dark-on-surface-variant" />
                      <span>{nav.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
