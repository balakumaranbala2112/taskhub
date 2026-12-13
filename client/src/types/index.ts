export type RouteView =
  | 'landing'
  | 'auth'
  | 'dashboard'
  | 'tasks'
  | 'projects'
  | 'calendar'
  | 'analytics'
  | 'settings';

export type TaskStatus = 'To Do' | 'In Progress' | 'Completed';
export type TaskPriority = 'High' | 'Medium' | 'Low' | 'Overdue';
export type ProjectStatus = 'On track' | 'In review' | 'At risk';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
  dailyDigest: boolean;
  theme: 'light' | 'dark';
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface TaskComment {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  text: string;
  createdAt: string;
}

export interface TaskItem {
  id: string;
  code: string;
  title: string;
  description: string;
  projectId: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  assigneeId: string;
  ownerId: string;
  subtasks: Subtask[];
  comments: TaskComment[];
  completedAt: string | null;
  createdAt: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  dueDate: string;
  memberIds: string[];
  ownerId: string;
  completedTasks: number;
  totalTasks: number;
  createdAt: string;
}

export interface ActivityItem {
  id: string;
  actorId: string;
  actorName: string;
  actorAvatar: string;
  message: string;
  taskId?: string;
  projectId?: string;
  createdAt: string;
}

export interface DashboardData {
  kpis: {
    completedThisWeek: number;
    completedDelta: string;
    inProgress: number;
    dueTomorrow: number;
    overdue: number;
    sprintProgress: number;
    activeTaskCount: number;
  };
  focusTasks: TaskItem[];
  projects: ProjectItem[];
  activities: ActivityItem[];
}

export interface AnalyticsData {
  rangeLabel: string;
  metrics: {
    completionRate: number;
    completionDelta: string;
    averageCycleTime: string;
    cycleDelta: string;
    tasksShipped: number;
    memberCount: number;
  };
  peakLabel: string;
  dailyVelocity: Array<{
    day: string;
    count: number;
    isWeekend: boolean;
  }>;
  activities: ActivityItem[];
}

export interface NotificationItem {
  id: string;
  message: string;
  actorName: string;
  actorAvatar: string;
  createdAt: string;
  unread: boolean;
}

export interface SearchResults {
  tasks: TaskItem[];
  projects: ProjectItem[];
  recentSearches: string[];
}
