import { listActivities } from './activityService.ts';
import { cacheGet, cacheSet } from './cacheService.ts';
import { listTasks } from './taskService.ts';
import { getWorkspaceByOwner } from './workspaceService.ts';

const SHORT_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatShortUtcDate(date: Date): string {
  return `${SHORT_MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}`;
}

export async function getAnalyticsSummary(userId: string): Promise<{
  payload: Record<string, unknown>;
  cacheHit: boolean;
}> {
  const cacheKey = `taskhub:cache:${userId}:analytics`;
  const cached = await cacheGet<Record<string, unknown>>(cacheKey);
  if (cached) {
    return { payload: cached, cacheHit: true };
  }

  const [tasks, activities, workspace] = await Promise.all([
    listTasks(userId),
    listActivities(userId, 15),
    getWorkspaceByOwner(userId),
  ]);

  const completedTasks = tasks.filter((t) => t.status === 'Completed');
  const completionRate =
    tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0;

  // Real average cycle time (createdAt -> completedAt) across completed tasks
  let averageCycleTime = '—';
  if (completedTasks.length > 0) {
    const cycleDays = completedTasks.map((t) => {
      const start = new Date(t.createdAt).getTime();
      const end = new Date(t.completedAt ?? t.createdAt).getTime();
      return Math.max(0, (end - start) / (1000 * 60 * 60 * 24));
    });
    const avg = cycleDays.reduce((sum, d) => sum + d, 0) / cycleDays.length;
    averageCycleTime = avg < 0.1 ? '< 0.1d' : `${avg.toFixed(1)}d`;
  }

  // Real 7-day rolling window ending today (UTC)
  const now = new Date();
  const windowDates: Date[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - i));
    windowDates.push(d);
  }

  const completionsByDay = new Map<string, number>();
  for (const task of completedTasks) {
    const dayKey = (task.completedAt ?? task.createdAt).slice(0, 10);
    completionsByDay.set(dayKey, (completionsByDay.get(dayKey) ?? 0) + 1);
  }

  const dailyVelocity = windowDates.map((d) => {
    const iso = d.toISOString().slice(0, 10);
    const weekdayIdx = d.getUTCDay();
    return {
      date: iso,
      day: SHORT_WEEKDAYS[weekdayIdx],
      count: completionsByDay.get(iso) ?? 0,
      isWeekend: weekdayIdx === 0 || weekdayIdx === 6,
    };
  });

  const peak = dailyVelocity.reduce(
    (best, cur) => (cur.count > best.count ? cur : best),
    dailyVelocity[0]
  );

  const completedLast7Days = dailyVelocity.reduce((sum, d) => sum + d.count, 0);
  const rangeLabel = `${formatShortUtcDate(windowDates[0])} – ${formatShortUtcDate(windowDates[6])}`;
  const memberCount = workspace?.members.length ?? 1;

  const payload = {
    rangeLabel,
    metrics: {
      completionRate,
      completionDelta: `${completedTasks.length} of ${tasks.length} done`,
      averageCycleTime,
      cycleDelta: completedTasks.length > 0 ? 'Based on completed tasks' : 'No completed tasks yet',
      tasksShipped: completedTasks.length,
      completedLast7Days,
      memberCount,
    },
    peakLabel: peak.count > 0 ? `Peak: ${peak.count} (${peak.day})` : 'No completions in 7d',
    dailyVelocity,
    activities,
  };

  await cacheSet(userId, cacheKey, payload, 60);
  return { payload, cacheHit: false };
}
