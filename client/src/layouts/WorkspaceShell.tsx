import { useEffect, useState, type ReactNode } from 'react';
import {
  BarChart3,
  Calendar,
  CheckCircle2,
  CheckSquare,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Plus,
  Search,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import { Avatar } from '../components/ui/Avatar';
import { Button } from '../components/ui/Button';
import { NotificationMenu } from '../features/notifications/NotificationMenu';
import type { NotificationItem, RouteView, UserProfile, WorkspaceInfo } from '../types';

interface WorkspaceShellProps {
  activeRoute: RouteView;
  onNavigate: (route: RouteView) => void;
  user: UserProfile;
  workspace: WorkspaceInfo | null;
  activeTaskCount: number;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenCommandPalette: () => void;
  onOpenNewTask: () => void;
  onSignOut: () => void;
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
  workspace,
  activeTaskCount,
  isDark,
  onToggleTheme,
  onOpenCommandPalette,
  onOpenNewTask,
  onSignOut,
  notifications,
  unreadCount,
  onMarkNotificationsRead,
  children,
}: WorkspaceShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  return (
    <div className="min-h-screen flex bg-light-background dark:bg-dark-background text-light-on-surface dark:text-dark-on-surface font-body antialiased transition-colors duration-state-change">
      {/* Desktop Sidebar */}
      <aside className="w-56 shrink-0 hidden md:flex flex-col justify-between min-h-screen sticky top-0 h-screen bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-r border-light-outline-variant dark:border-dark-outline-variant px-3 py-3.5">
        <div className="flex flex-col gap-5">
          {/* Workspace Brand Header */}
          <div className="flex items-center justify-between gap-2 px-1.5">
            <button
              type="button"
              onClick={() => onNavigate('landing')}
              className="flex items-center gap-2 py-1 text-left rounded-sm hover:opacity-85 transition-opacity cursor-pointer min-w-0"
            >
              <span className="w-7 h-7 rounded-sm bg-light-primary dark:bg-dark-primary flex items-center justify-center text-light-on-primary dark:text-dark-on-primary shrink-0">
                <CheckSquare className="w-3.5 h-3.5" strokeWidth={2} />
              </span>
              <div className="min-w-0">
                <span className="block font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                  TaskHub
                </span>
              </div>
            </button>
            {user.isDemo && (
              <span className="px-1.5 py-0.5 rounded-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant font-caption text-[10px] uppercase tracking-wider shrink-0">
                Demo
              </span>
            )}
          </div>

          {workspace && (
            <div className="px-2">
              <p className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                {workspace.name}
              </p>
            </div>
          )}

          {/* Navigation */}
          <nav className="flex flex-col gap-0.5" aria-label="Workspace navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Icon className="w-4 h-4 shrink-0" strokeWidth={1.6} />
                    <span className="font-label text-label-lg">{item.label}</span>
                  </span>
                  {item.id === 'tasks' && activeTaskCount > 0 && (
                    <span className="inline-flex items-center justify-center min-w-5 h-4 px-1 rounded-sm bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant font-caption text-caption tabular-nums">
                      {activeTaskCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Profile Footer */}
        <div className="pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-1.5">
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="flex items-center gap-2 p-1.5 rounded-sm hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors text-left cursor-pointer min-w-0 flex-1"
          >
            <Avatar src={user.avatar} name={user.name} size="sm" />
            <div className="min-w-0 flex flex-col">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface truncate">
                {user.name}
              </span>
              <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                {user.email}
              </span>
            </div>
          </button>
          <button
            type="button"
            onClick={onSignOut}
            aria-label="Sign out"
            title="Sign out"
            className="p-1.5 rounded-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors cursor-pointer shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" strokeWidth={1.6} />
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="h-14 sticky top-0 z-30 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-lowest/95 backdrop-blur-sm border-b border-light-outline-variant dark:border-dark-outline-variant px-4 md:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 flex-1 max-w-md">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="md:hidden inline-flex items-center justify-center w-8 h-8 rounded-sm border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface cursor-pointer"
            >
              <Menu className="w-4 h-4" strokeWidth={1.6} />
            </button>
            <button
              type="button"
              onClick={onOpenCommandPalette}
              className="relative flex-1 flex items-center text-left h-8 rounded-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low pl-8 pr-12 font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-light-outline dark:hover:border-dark-outline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-indigo/30 transition-colors cursor-pointer"
            >
              <span
                aria-hidden="true"
                className="absolute left-2.5 text-light-on-surface-variant dark:text-dark-on-surface-variant pointer-events-none flex items-center"
              >
                <Search className="w-3.5 h-3.5" strokeWidth={1.6} />
              </span>
              <span className="truncate">Search tasks, projects...</span>
              <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded-sm bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-caption text-[10px] text-light-on-surface-variant dark:text-dark-on-surface-variant absolute right-1.5">
                ⌘K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle light or dark mode"
              className="inline-flex items-center justify-center w-8 h-8 rounded-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors cursor-pointer"
            >
              {isDark ? (
                <Sun className="w-4 h-4" strokeWidth={1.6} />
              ) : (
                <Moon className="w-4 h-4" strokeWidth={1.6} />
              )}
            </button>

            <NotificationMenu
              notifications={notifications}
              unreadCount={unreadCount}
              onMarkNotificationsRead={onMarkNotificationsRead}
            />

            <Button variant="primary" size="sm" onClick={onOpenNewTask}>
              <Plus className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
              <span className="hidden sm:inline">New task</span>
            </Button>
          </div>
        </header>

        {/* Main Content Slot */}
        {children}
      </div>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Workspace menu">
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-light-on-surface/40 dark:bg-dark-background/75"
          />
          <div className="relative w-64 max-w-[82vw] min-h-screen bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-r border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col justify-between">
            <div className="flex flex-col gap-5">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigate('landing');
                  }}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <span className="w-7 h-7 rounded-sm bg-light-primary dark:bg-dark-primary flex items-center justify-center text-light-on-primary dark:text-dark-on-primary">
                    <CheckSquare className="w-3.5 h-3.5" strokeWidth={2} />
                  </span>
                  <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    TaskHub
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="p-1.5 rounded-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low cursor-pointer"
                >
                  <X className="w-4 h-4" strokeWidth={1.6} />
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
                      className={`flex items-center justify-between gap-2 px-3 py-2 rounded-sm font-label text-label-lg cursor-pointer ${
                        isActive
                          ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4" strokeWidth={1.6} />
                        <span>{item.label}</span>
                      </span>
                      {item.id === 'tasks' && activeTaskCount > 0 && (
                        <span className="text-caption tabular-nums">{activeTaskCount}</span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Avatar src={user.avatar} name={user.name} size="sm" />
                <div className="min-w-0">
                  <p className="font-label text-label-md truncate">{user.name}</p>
                  <p className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                    {user.email}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onSignOut();
                }}
                aria-label="Sign out"
                className="p-1.5 rounded-sm text-light-on-surface-variant dark:text-dark-on-surface-variant cursor-pointer"
              >
                <LogOut className="w-4 h-4" strokeWidth={1.6} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
