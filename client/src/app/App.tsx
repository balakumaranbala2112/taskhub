import { useCallback, useEffect, useState } from 'react';
import { analyticsService } from '../features/analytics/analyticsService';
import { AnalyticsPage } from '../features/analytics/AnalyticsPage';
import { authService } from '../features/auth/authService';
import { AuthPage } from '../features/auth/AuthPage';
import { LandingPage } from '../features/auth/LandingPage';
import { CalendarPage } from '../features/calendar/CalendarPage';
import { dashboardService } from '../features/dashboard/dashboardService';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { notificationsService } from '../features/notifications/notificationsService';
import { NewProjectModal } from '../features/projects/NewProjectModal';
import { ProjectsPage } from '../features/projects/ProjectsPage';
import { projectsService } from '../features/projects/projectsService';
import { CommandPalette } from '../features/search/CommandPalette';
import { SettingsPage } from '../features/settings/SettingsPage';
import { settingsService } from '../features/settings/settingsService';
import { MyTasksPage } from '../features/tasks/MyTasksPage';
import { NewTaskModal } from '../features/tasks/NewTaskModal';
import { TaskDetailDrawer } from '../features/tasks/TaskDetailDrawer';
import { tasksService } from '../features/tasks/tasksService';
import { WorkspaceShell } from '../layouts/WorkspaceShell';
import type {
  AnalyticsData,
  DashboardData,
  NotificationItem,
  ProjectItem,
  ProjectStatus,
  RouteView,
  Subtask,
  TaskItem,
  TaskPriority,
  TaskStatus,
  TeamMember,
  UserProfile,
} from '../types';

const ROUTE_TO_PATH: Record<RouteView, string> = {
  landing: '/',
  auth: '/auth',
  dashboard: '/dashboard',
  tasks: '/tasks',
  projects: '/projects',
  calendar: '/calendar',
  analytics: '/analytics',
  settings: '/settings',
};

function readRouteFromPath(): RouteView {
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
  const match = (Object.entries(ROUTE_TO_PATH) as Array<[RouteView, string]>).find(
    ([, path]) => path === pathname
  );
  return match ? match[0] : 'landing';
}

function readInitialTheme(): boolean {
  try {
    return localStorage.getItem('taskhub-theme') === 'dark';
  } catch {
    return false;
  }
}

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(readInitialTheme);
  const [route, setRouteState] = useState<RouteView>(readRouteFromPath);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [sessionChecking, setSessionChecking] = useState<boolean>(true);
  const [launchingDemo, setLaunchingDemo] = useState(false);

  const [user, setUser] = useState<UserProfile | null>(null);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [projectFilterId, setProjectFilterId] = useState<string | null>(null);
  const [commandOpen, setCommandOpen] = useState(false);
  const [newTaskOpen, setNewTaskOpen] = useState(false);
  const [newTaskDate, setNewTaskDate] = useState<string | undefined>(undefined);
  const [newProjectOpen, setNewProjectOpen] = useState(false);

  const navigate = useCallback((nextRoute: RouteView, replace = false) => {
    setRouteState(nextRoute);
    const targetPath = ROUTE_TO_PATH[nextRoute];
    if (window.location.pathname !== targetPath) {
      if (replace) {
        window.history.replaceState(null, '', targetPath);
      } else {
        window.history.pushState(null, '', targetPath);
      }
    }
  }, []);

  // Sync browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      setRouteState(readRouteFromPath());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', isDark);
    try {
      localStorage.setItem('taskhub-theme', isDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  // Global ⌘K / Ctrl+K shortcut for workspace command palette
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        if (!user) return;
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [user]);

  const refreshWorkspace = useCallback(async () => {
    try {
      const [dashRes, tasksRes, projRes, analyticsRes, notifRes] = await Promise.all([
        dashboardService.getDashboard(),
        tasksService.getTasks(),
        projectsService.getProjects(),
        analyticsService.getAnalytics(),
        notificationsService.getNotifications(),
      ]);
      setDashboard(dashRes);
      setTasks(tasksRes.tasks);
      setProjects(projRes.projects);
      setAnalytics(analyticsRes);
      setNotifications(notifRes.items);
      setUnreadCount(notifRes.unreadCount);
    } catch (err) {
      console.error('Failed to sync workspace data:', err);
    }
  }, []);

  // Restore session from HttpOnly cookie via /api/auth/me on initial mount
  useEffect(() => {
    let active = true;
    const restoreSession = async () => {
      try {
        const res = await authService.getSession();
        if (!active) return;
        setUser(res.user);
        setTeam(res.team);
        try {
          if (!localStorage.getItem('taskhub-theme')) {
            setIsDark(res.user.theme === 'dark');
          }
        } catch {
          // ignore storage errors
        }
        const currentRoute = readRouteFromPath();
        if (currentRoute === 'auth') {
          navigate('dashboard', true);
        }
        await refreshWorkspace();
      } catch {
        if (!active) return;
        setUser(null);
      } finally {
        if (active) setSessionChecking(false);
      }
    };
    void restoreSession();
    return () => {
      active = false;
    };
  }, [navigate, refreshWorkspace]);

  const handleAuthenticated = useCallback(
    async (loggedInUser: UserProfile, teamList: TeamMember[]) => {
      setUser(loggedInUser);
      setTeam(teamList);
      navigate('dashboard');
      await refreshWorkspace();
    },
    [navigate, refreshWorkspace]
  );

  const handleEnterWorkspace = async () => {
    if (user) {
      navigate('dashboard');
      void refreshWorkspace();
      return;
    }
    setLaunchingDemo(true);
    try {
      const res = await authService.loginDemo();
      await handleAuthenticated(res.user, res.team);
    } finally {
      setLaunchingDemo(false);
    }
  };

  const handleToggleTheme = () => setIsDark((prev) => !prev);
  const handleSetTheme = (theme: 'light' | 'dark') => setIsDark(theme === 'dark');

  const handleToggleTaskComplete = async (task: TaskItem) => {
    const previousStatus = task.status;
    const nextStatus: TaskStatus = task.status === 'Completed' ? 'In Progress' : 'Completed';
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, status: nextStatus } : t)));
    try {
      await tasksService.updateTask(task.id, { status: nextStatus });
      await refreshWorkspace();
    } catch (err) {
      setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, status: previousStatus } : t)));
      console.error('Failed to update task status:', err);
    }
  };

  const handleMoveTaskStatus = async (taskId: string, status: TaskStatus) => {
    const existing = tasks.find((t) => t.id === taskId);
    if (!existing || existing.status === status) return;
    const previousStatus = existing.status;
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status } : t)));
    try {
      await tasksService.updateTask(taskId, { status });
      await refreshWorkspace();
    } catch (err) {
      setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status: previousStatus } : t)));
      console.error('Failed to move task status:', err);
    }
  };

  const handleUpdateTask = async (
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
  ) => {
    const res = await tasksService.updateTask(taskId, patch);
    setTasks((prev) => prev.map((t) => (t.id === taskId ? res.task : t)));
    await refreshWorkspace();
  };

  const handleAddComment = async (taskId: string, text: string) => {
    const res = await tasksService.addTaskComment(taskId, text);
    setTasks((prev) => prev.map((t) => (t.id === taskId ? res.task : t)));
    await refreshWorkspace();
  };

  const handleDeleteTask = async (taskId: string) => {
    await tasksService.deleteTask(taskId);
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    await refreshWorkspace();
  };

  const handleCreateTask = async (input: {
    title: string;
    description: string;
    projectId: string;
    status: TaskStatus;
    priority: TaskPriority;
    dueDate: string;
    assigneeId: string;
  }) => {
    const res = await tasksService.createTask(input);
    setTasks((prev) => [...prev, res.task]);
    await refreshWorkspace();
  };

  const handleCreateProject = async (input: {
    name: string;
    description: string;
    status: ProjectStatus;
    dueDate: string;
    memberIds: string[];
  }) => {
    await projectsService.createProject(input);
    await refreshWorkspace();
  };

  const handleUpdateProfile = async (input: {
    name?: string;
    email?: string;
    dailyDigest?: boolean;
    theme?: 'light' | 'dark';
  }) => {
    const res = await settingsService.updateProfile(input);
    setUser(res.user);
    await refreshWorkspace();
  };

  const handleSignOut = async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
      setTasks([]);
      setProjects([]);
      setDashboard(null);
      setAnalytics(null);
      setSelectedTaskId(null);
      navigate('landing');
    }
  };

  const handleDeleteWorkspace = async () => {
    await settingsService.deleteWorkspace();
    setSelectedTaskId(null);
    await refreshWorkspace();
  };

  const handleMarkNotificationsRead = async () => {
    setUnreadCount(0);
    await notificationsService.markNotificationsRead().catch(() => {});
  };

  if (sessionChecking && route !== 'landing') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-light-background dark:bg-dark-background text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-body-md">
        Restoring your workspace...
      </div>
    );
  }

  // Public screens
  if (route === 'landing') {
    return (
      <LandingPage
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
        onOpenAuth={(mode = 'signin') => {
          setAuthMode(mode);
          navigate('auth');
        }}
        onEnterWorkspace={() => void handleEnterWorkspace()}
        launchingDemo={launchingDemo}
      />
    );
  }

  if (route === 'auth' || !user) {
    return (
      <AuthPage
        initialMode={authMode}
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
        onBackToLanding={() => navigate('landing')}
        onAuthenticated={(u, t) => void handleAuthenticated(u, t)}
      />
    );
  }

  const activeTaskCount = tasks.filter((t) => t.status !== 'Completed').length;
  const selectedTask = selectedTaskId ? tasks.find((t) => t.id === selectedTaskId) ?? null : null;

  return (
    <>
      <WorkspaceShell
        activeRoute={route}
        onNavigate={(nextRoute) => {
          if (nextRoute !== 'tasks') setProjectFilterId(null);
          navigate(nextRoute);
        }}
        user={user}
        activeTaskCount={activeTaskCount}
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
        onOpenCommandPalette={() => setCommandOpen(true)}
        onOpenNewTask={() => {
          setNewTaskDate(undefined);
          setNewTaskOpen(true);
        }}
        notifications={notifications}
        unreadCount={unreadCount}
        onMarkNotificationsRead={() => void handleMarkNotificationsRead()}
      >
        {route === 'dashboard' && (
          <DashboardPage
            user={user}
            data={dashboard}
            team={team}
            onToggleTaskComplete={(task) => void handleToggleTaskComplete(task)}
            onOpenTask={(task) => setSelectedTaskId(task.id)}
            onSelectProject={(project) => {
              setProjectFilterId(project.id);
              navigate('tasks');
            }}
            onNavigate={(next) => navigate(next)}
          />
        )}

        {route === 'tasks' && (
          <MyTasksPage
            tasks={tasks}
            projects={projects}
            team={team}
            projectFilterId={projectFilterId}
            onClearProjectFilter={() => setProjectFilterId(null)}
            onToggleTaskComplete={(task) => void handleToggleTaskComplete(task)}
            onMoveTaskStatus={(taskId, status) => void handleMoveTaskStatus(taskId, status)}
            onOpenTask={(task) => setSelectedTaskId(task.id)}
          />
        )}

        {route === 'projects' && (
          <ProjectsPage
            projects={projects}
            team={team}
            onSelectProject={(project) => {
              setProjectFilterId(project.id);
              navigate('tasks');
            }}
            onOpenNewProject={() => setNewProjectOpen(true)}
          />
        )}

        {route === 'calendar' && (
          <CalendarPage
            tasks={tasks}
            projects={projects}
            onOpenTask={(task) => setSelectedTaskId(task.id)}
            onSelectProject={(project) => {
              setProjectFilterId(project.id);
              navigate('tasks');
            }}
            onCreateTaskOnDate={(isoDate) => {
              setNewTaskDate(isoDate);
              setNewTaskOpen(true);
            }}
          />
        )}

        {route === 'analytics' && <AnalyticsPage data={analytics} />}

        {route === 'settings' && (
          <SettingsPage
            user={user}
            isDark={isDark}
            onSetTheme={handleSetTheme}
            onUpdateProfile={handleUpdateProfile}
            onSignOut={handleSignOut}
            onDeleteWorkspace={handleDeleteWorkspace}
          />
        )}
      </WorkspaceShell>

      <TaskDetailDrawer
        task={selectedTask}
        projects={projects}
        team={team}
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
        onClose={() => setSelectedTaskId(null)}
        onUpdateTask={handleUpdateTask}
        onAddComment={handleAddComment}
        onDeleteTask={handleDeleteTask}
      />

      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        onSelectTask={(task) => setSelectedTaskId(task.id)}
        onSelectProject={(project) => {
          setProjectFilterId(project.id);
          navigate('tasks');
        }}
        onNavigate={(nextRoute) => navigate(nextRoute)}
        onCreateTask={() => {
          setNewTaskDate(undefined);
          setNewTaskOpen(true);
        }}
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
      />

      <NewTaskModal
        open={newTaskOpen}
        projects={projects}
        team={team}
        defaultProjectId={projectFilterId ?? undefined}
        defaultDueDate={newTaskDate}
        onClose={() => setNewTaskOpen(false)}
        onSubmit={handleCreateTask}
      />

      <NewProjectModal
        open={newProjectOpen}
        team={team}
        onClose={() => setNewProjectOpen(false)}
        onSubmit={handleCreateProject}
      />
    </>
  );
}
