import { useCallback, useEffect, useState } from 'react';
import { ToastContainer, type ToastMessage } from '../components/ui/Toast';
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
import { registerSessionExpiredHandler } from '../lib/apiClient';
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
  WorkspaceInfo,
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
  const [workspaceLoading, setWorkspaceLoading] = useState<boolean>(false);
  const [launchingDemo, setLaunchingDemo] = useState(false);

  const [user, setUser] = useState<UserProfile | null>(null);
  const [workspace, setWorkspace] = useState<WorkspaceInfo | null>(null);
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
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback((type: 'error' | 'success', message: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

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

  const clearSessionState = useCallback(() => {
    setUser(null);
    setWorkspace(null);
    setTeam([]);
    setTasks([]);
    setProjects([]);
    setDashboard(null);
    setAnalytics(null);
    setNotifications([]);
    setUnreadCount(0);
    setSelectedTaskId(null);
    setProjectFilterId(null);
    setToasts([]);
  }, []);

  // Register global 401/refresh-failure handler
  useEffect(() => {
    return registerSessionExpiredHandler(() => {
      clearSessionState();
      navigate('auth', true);
      pushToast('error', 'Your session has expired. Please sign in again.');
    });
  }, [clearSessionState, navigate, pushToast]);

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

  // Global Cmd+K / Ctrl+K shortcut for workspace command palette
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
    setWorkspaceLoading(true);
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
      pushToast('error', err instanceof Error ? err.message : 'Failed to load workspace data.');
    } finally {
      setWorkspaceLoading(false);
    }
  }, [pushToast]);

  // Restore session from HttpOnly cookie via /api/auth/me on initial mount
  useEffect(() => {
    let active = true;
    const restoreSession = async () => {
      try {
        const res = await authService.getSession();
        if (!active) return;
        setUser(res.user);
        setTeam(res.team);
        setWorkspace(res.workspace);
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
        clearSessionState();
      } finally {
        if (active) setSessionChecking(false);
      }
    };
    void restoreSession();
    return () => {
      active = false;
    };
  }, [clearSessionState, navigate, refreshWorkspace]);

  const handleAuthenticated = useCallback(
    async (loggedInUser: UserProfile, teamList: TeamMember[], ws: WorkspaceInfo) => {
      setUser(loggedInUser);
      setTeam(teamList);
      setWorkspace(ws);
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
      await handleAuthenticated(res.user, res.team, res.workspace);
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Failed to start demo workspace.');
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
      pushToast('error', err instanceof Error ? err.message : 'Failed to update task status.');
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
      pushToast('error', err instanceof Error ? err.message : 'Failed to update task status.');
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
    pushToast('success', 'Task deleted.');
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
    pushToast('success', 'Task created.');
    await refreshWorkspace();
  };

  const handleSaveProject = async (
    input: {
      name: string;
      description: string;
      status: ProjectStatus;
      dueDate: string;
      memberIds: string[];
    },
    projectId?: string
  ) => {
    if (projectId) {
      await projectsService.updateProject(projectId, input);
      pushToast('success', 'Project updated.');
    } else {
      await projectsService.createProject(input);
      pushToast('success', 'Project created.');
    }
    await refreshWorkspace();
  };

  const handleDeleteProject = async (projectId: string) => {
    try {
      await projectsService.deleteProject(projectId);
      if (projectFilterId === projectId) {
        setProjectFilterId(null);
      }
      pushToast('success', 'Project deleted.');
      await refreshWorkspace();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Failed to delete project.');
      throw err;
    }
  };

  const handleUpdateProfile = async (input: {
    name?: string;
    email?: string;
    role?: string;
    theme?: 'light' | 'dark';
  }) => {
    const res = await settingsService.updateProfile(input);
    setUser(res.user);
    setTeam(res.team);
    await refreshWorkspace();
  };

  const handleChangePassword = async (input: {
    currentPassword: string;
    newPassword: string;
  }) => {
    await settingsService.changePassword(input);
    pushToast('success', 'Password updated.');
  };

  const handleSignOut = async () => {
    try {
      await authService.logout();
    } finally {
      clearSessionState();
      navigate('landing');
    }
  };

  const handleDeleteWorkspace = async () => {
    await settingsService.deleteWorkspace();
    setSelectedTaskId(null);
    setProjectFilterId(null);
    pushToast('success', 'Workspace data cleared.');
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

  if (route === 'landing') {
    return (
      <>
        <LandingPage
          isDark={isDark}
          onToggleTheme={handleToggleTheme}
          onOpenAuth={(mode = 'signin') => {
            setAuthMode(mode);
            navigate('auth');
          }}
          onEnterWorkspace={() => void handleEnterWorkspace()}
          launchingDemo={launchingDemo}
          isSignedIn={Boolean(user)}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  if (route === 'auth' || !user) {
    return (
      <>
        <AuthPage
          initialMode={authMode}
          isDark={isDark}
          onToggleTheme={handleToggleTheme}
          onBackToLanding={() => navigate('landing')}
          onAuthenticated={(u, t, ws) => void handleAuthenticated(u, t, ws)}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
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
        workspace={workspace}
        activeTaskCount={activeTaskCount}
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
        onOpenCommandPalette={() => setCommandOpen(true)}
        onOpenNewTask={() => {
          setNewTaskDate(undefined);
          setNewTaskOpen(true);
        }}
        onSignOut={() => void handleSignOut()}
        notifications={notifications}
        unreadCount={unreadCount}
        onMarkNotificationsRead={() => void handleMarkNotificationsRead()}
      >
        {route === 'dashboard' && (
          <DashboardPage
            user={user}
            data={dashboard}
            team={team}
            loading={workspaceLoading && !dashboard}
            onToggleTaskComplete={(task) => void handleToggleTaskComplete(task)}
            onOpenTask={(task) => setSelectedTaskId(task.id)}
            onSelectProject={(project) => {
              setProjectFilterId(project.id);
              navigate('tasks');
            }}
            onNavigate={(next) => navigate(next)}
            onOpenNewProject={() => {
              setEditingProject(null);
              setProjectModalOpen(true);
            }}
            onOpenNewTask={() => {
              setNewTaskDate(undefined);
              setNewTaskOpen(true);
            }}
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
            onOpenNewTask={() => {
              setNewTaskDate(undefined);
              setNewTaskOpen(true);
            }}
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
            onOpenNewProject={() => {
              setEditingProject(null);
              setProjectModalOpen(true);
            }}
            onEditProject={(project) => {
              setEditingProject(project);
              setProjectModalOpen(true);
            }}
            onDeleteProject={handleDeleteProject}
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
            workspace={workspace}
            isDark={isDark}
            onSetTheme={handleSetTheme}
            onUpdateProfile={handleUpdateProfile}
            onChangePassword={handleChangePassword}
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
        currentUserId={user.id}
        defaultProjectId={projectFilterId ?? undefined}
        defaultDueDate={newTaskDate}
        onClose={() => setNewTaskOpen(false)}
        onSubmit={handleCreateTask}
      />

      <NewProjectModal
        open={projectModalOpen}
        project={editingProject}
        team={team}
        currentUserId={user.id}
        onClose={() => {
          setProjectModalOpen(false);
          setEditingProject(null);
        }}
        onSubmit={handleSaveProject}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}
