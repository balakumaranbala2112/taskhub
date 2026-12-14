import { listActivities } from './activityService.ts';
import { cacheGet, cacheSet } from './cacheService.ts';
import { listProjects } from './projectService.ts';
import { listTasks } from './taskService.ts';

function isoDayOffset(daysOffset: number): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + daysOffset);
  return date.toISOString().slice(0, 10);
}

export async function getDashboardSummary(userId: string): Promise<{
  payload: Record<string, unknown>;
  cacheHit: boolean;
}> {
  const cacheKey = `taskhub:cache:${userId}:dashboard`;
  const cached = await cacheGet<Record<string, unknown>>(cacheKey);
  if (cached) {
    return { payload: cached, cacheHit: true };
  }

  const [projects, tasks, activities] = await Promise.all([
    listProjects(userId),
    listTasks(userId),
    listActivities(userId, 6),
  ]);

  const todayIso = isoDayOffset(0);
  const tomorrowIso = isoDayOffset(1);
  const sevenDaysAgoIso = isoDayOffset(-6);
  const fourteenDaysAgoIso = isoDayOffset(-13);
  const eightDaysAgoIso = isoDayOffset(-7);

  const completedTasks = tasks.filter((t) => t.status === 'Completed');
  const completedThisWeek = completedTasks.filter((t) => {
    const day = (t.completedAt ?? t.createdAt).slice(0, 10);
    return day >= sevenDaysAgoIso && day <= todayIso;
  }).length;

  const completedPrevWeek = completedTasks.filter((t) => {
    const day = (t.completedAt ?? t.createdAt).slice(0, 10);
    return day >= fourteenDaysAgoIso && day <= eightDaysAgoIso;
  }).length;

  const completedDelta =
    completedPrevWeek > 0
      ? `${completedThisWeek >= completedPrevWeek ? '+' : ''}${Math.round(
          ((completedThisWeek - completedPrevWeek) / completedPrevWeek) * 100
        )}% vs prior 7d`
      : completedThisWeek > 0
        ? `${completedThisWeek} in last 7d`
        : 'No completions yet';

  const inProgressTasks = tasks.filter((t) => t.status === 'In Progress');
  const overdueTasks = tasks.filter(
    (t) => t.status !== 'Completed' && (t.dueDate < todayIso || t.priority === 'Overdue')
  );
  const dueTodayCount = tasks.filter(
    (t) => t.status !== 'Completed' && t.dueDate === todayIso
  ).length;
  const dueTomorrowCount = tasks.filter(
    (t) => t.status !== 'Completed' && t.dueDate === tomorrowIso
  ).length;
  const activeCount = tasks.filter((t) => t.status !== 'Completed').length;

  const sprintProgress =
    tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0;

  const projectSummaries = projects.map((p) => {
    const pTasks = tasks.filter((t) => t.projectId === p.id);
    const pCompleted = pTasks.filter((t) => t.status === 'Completed').length;
    return {
      ...p,
      completedTasks: pCompleted,
      totalTasks: pTasks.length,
    };
  });

  // Sort focus tasks: incomplete first (overdue/today/earliest dueDate), then completed
  const focusTasks = [...tasks]
    .sort((a, b) => {
      if (a.status === 'Completed' && b.status !== 'Completed') return 1;
      if (a.status !== 'Completed' && b.status === 'Completed') return -1;
      return a.dueDate.localeCompare(b.dueDate);
    })
    .slice(0, 6);

  const payload = {
    kpis: {
      completedThisWeek,
      completedTotal: completedTasks.length,
      completedDelta,
      inProgress: inProgressTasks.length,
      dueToday: dueTodayCount,
      dueTomorrow: dueTomorrowCount,
      overdue: overdueTasks.length,
      sprintProgress,
      totalTaskCount: tasks.length,
      activeTaskCount: activeCount,
    },
    focusTasks,
    projects: projectSummaries,
    activities,
  };

  await cacheSet(userId, cacheKey, payload, 45);
  return { payload, cacheHit: false };
}
