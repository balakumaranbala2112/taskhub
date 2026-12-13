import { useState, type ReactNode } from 'react';
import {
  BarChart3,
  Calendar,
  CheckCircle2,
  CheckSquare,
  FolderKanban,
  LayoutDashboard,
  Menu,
  Moon,
  Plus,
  Search,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import { Avatar } from '../components/ui/Avatar';
import { NotificationMenu } from '../features/notifications/NotificationMenu';
import type { NotificationItem, RouteView, UserProfile } from '../types';

interface WorkspaceShellProps {
  activeRoute: RouteView;
  onNavigate: (route: RouteView) => void;
  user: UserProfile;
  activeTaskCount: number;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenCommandPalette: () => void;
  onOpenNewTask: () => void;
  notifications: NotificationItem[];
  unreadCount: number;
  onMarkNotificationsRead: () => void;
  children: ReactNode;
}

const NAV_ITEMS: Array<{ id: RouteView; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'tasks', label: 'My Tasks', icon: CheckCircle2 },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'calendar', label: 'Calendar', icon: Calendar },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function WorkspaceShell({
  activeRoute,
  onNavigate,
  user,
  activeTaskCount,
  isDark,
  onToggleTheme,
  onOpenCommandPalette,
  onOpenNewTask,
  notifications,
  unreadCount,
  onMarkNotificationsRead,
  children,
}: WorkspaceShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-light-background dark:bg-dark-background text-light-on-surface dark:text-dark-on-surface font-body antialiased transition-colors duration-state-change">
      {/* Fixed Left Sidebar */}
      <aside className="w-60 shrink-0 hidden md:flex flex-col justify-between min-h-screen sticky top-0 h-screen bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-r border-light-outline-variant dark:border-dark-outline-variant p-gutter-md">
        <div className="flex flex-col gap-gutter-lg">
          {/* Brand */}
          <button
            type="button"
            onClick={() => onNavigate('landing')}
            className="flex items-center gap-gutter-sm px-2 py-1 text-left rounded hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors cursor-pointer"
          >
            <span className="w-8 h-8 rounded bg-gradient-to-b from-brand-indigo to-light-primary flex items-center justify-center text-light-on-primary shadow-sm shrink-0">
              <CheckSquare className="w-4 h-4" strokeWidth={1.75} />
            </span>
            <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
              TaskHub
            </span>
          </button>

          {/* Navigation */}
          <nav className="flex flex-col gap-1" aria-label="Workspace navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`flex items-center justify-between gap-gutter-sm px-3 py-2 rounded transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  <span className="flex items-center gap-gutter-sm">
                    <Icon className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                    <span className="font-label text-label-lg">{item.label}</span>
                  </span>
                  {item.id === 'tasks' && (
                    <span
                      className={`inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full font-label text-label-md tabular-nums ${
                        isActive
                          ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-primary-container dark:text-dark-on-primary-container'
                          : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    >
                      {activeTaskCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Profile Footer */}
        <button
          type="button"
          onClick={() => onNavigate('settings')}
          className="flex items-center gap-gutter-sm p-2 rounded hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors text-left cursor-pointer"
        >
          <Avatar
            src={user.avatar}
            name={user.name}
            size="md"
            className="ring-2 ring-light-outline-variant dark:ring-dark-outline-variant"
          />
          <div className="min-w-0 flex flex-col">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface truncate">
              {user.name}
            </span>
            <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              {user.email}
            </span>
          </div>
        </button>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="h-16 sticky top-0 z-30 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-b border-light-outline-variant dark:border-dark-outline-variant px-gutter-md md:px-gutter-lg flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm flex-1 max-w-md">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
            >
              <Menu className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={onOpenCommandPalette}
              className="relative flex-1 flex items-center text-left rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low pl-9 pr-14 py-1.5 font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-brand-indigo/60 focus:border-brand-indigo focus:ring-2 focus:ring-brand-indigo/20 focus:outline-none transition-colors cursor-pointer"
            >
              <span
                aria-hidden="true"
                className="absolute left-3 text-light-on-surface-variant dark:text-dark-on-surface-variant pointer-events-none flex items-center"
              >
                <Search className="w-4 h-4" strokeWidth={1.5} />
              </span>
              <span className="truncate">Search tasks, projects...</span>
              <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant absolute right-2">
                ⌘K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle light or dark mode"
              className="inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors cursor-pointer"
            >
              {isDark ? (
                <Sun className="w-4 h-4" strokeWidth={1.5} />
              ) : (
                <Moon className="w-4 h-4" strokeWidth={1.5} />
              )}
            </button>

            <NotificationMenu
              notifications={notifications}
              unreadCount={unreadCount}
              onMarkNotificationsRead={onMarkNotificationsRead}
            />

            <button
              type="button"
              onClick={onOpenNewTask}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded bg-gradient-to-b from-brand-indigo-deep to-light-primary dark:from-brand-indigo dark:to-brand-indigo-deep text-light-on-primary shadow-sm hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              <span className="font-label text-label-lg hidden sm:inline">New Task</span>
            </button>
          </div>
        </header>

        {/* Main Content Slot */}
        {children}
      </div>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true">
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-light-on-surface/40 dark:bg-dark-background/70"
          />
          <div className="relative w-64 max-w-[80vw] min-h-screen bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-r border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col justify-between">
            <div className="flex flex-col gap-gutter-lg">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigate('landing');
                  }}
                  className="flex items-center gap-gutter-sm"
                >
                  <span className="w-7 h-7 rounded bg-gradient-to-b from-brand-indigo to-light-primary flex items-center justify-center text-light-on-primary">
                    <CheckSquare className="w-4 h-4" strokeWidth={1.75} />
                  </span>
                  <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    TaskHub
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="p-1.5 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low"
                >
                  <X className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>

              <nav className="flex flex-col gap-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeRoute === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onNavigate(item.id);
                      }}
                      className={`flex items-center justify-between gap-gutter-sm px-3 py-2 rounded font-label text-label-lg ${
                        isActive
                          ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    >
                      <span className="flex items-center gap-gutter-sm">
                        <Icon className="w-4 h-4" strokeWidth={1.5} />
                        <span>{item.label}</span>
                      </span>
                      {item.id === 'tasks' && (
                        <span className="text-label-md tabular-nums">{activeTaskCount}</span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
