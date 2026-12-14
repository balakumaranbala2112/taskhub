import { useState } from 'react';
import { Activity, BarChart3, Calendar } from 'lucide-react';
import { Avatar } from '../../components/ui/Avatar';
import { EmptyState } from '../../components/ui/EmptyState';
import { formatActivityTimestamp } from '../../lib/format';
import type { AnalyticsData } from '../../types';

interface AnalyticsPageProps {
  data: AnalyticsData | null;
}

export function AnalyticsPage({ data }: AnalyticsPageProps) {
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);

  if (!data) {
    return (
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-6">
        <div className="h-7 w-56 rounded bg-light-surface-container dark:bg-dark-surface-container animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-24 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low animate-pulse"
            />
          ))}
        </div>
      </main>
    );
  }

  const { rangeLabel, metrics, peakLabel, dailyVelocity, activities } = data;
  const maxCount = Math.max(...dailyVelocity.map((d) => d.count), 1);

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Analytics &amp; Activity
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            Completion throughput and workspace history across the last 7 days
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low font-label text-label-md text-light-on-surface dark:text-dark-on-surface self-start sm:self-auto whitespace-nowrap">
          <Calendar className="w-3.5 h-3.5" strokeWidth={1.5} />
          <span>{rangeLabel}</span>
        </span>
      </div>

      {/* Real KPI Strip */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <article className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col gap-1">
          <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Completion rate
          </span>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {metrics.completionRate}%
            </span>
            <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {metrics.completionDelta}
            </span>
          </div>
        </article>

        <article className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col gap-1">
          <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Average cycle time
          </span>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {metrics.averageCycleTime}
            </span>
            <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {metrics.cycleDelta}
            </span>
          </div>
        </article>

        <article className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col gap-1">
          <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Tasks shipped
          </span>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {metrics.tasksShipped}
            </span>
            <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {metrics.completedLast7Days} this week · {metrics.memberCount}{' '}
              {metrics.memberCount === 1 ? 'member' : 'members'}
            </span>
          </div>
        </article>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Velocity Chart */}
        <section className="lg:col-span-2 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              Tasks completed per day
            </h2>
            <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {peakLabel}
            </span>
          </div>

          {metrics.completedLast7Days === 0 ? (
            <EmptyState
              compact
              icon={<BarChart3 className="w-5 h-5" strokeWidth={1.5} />}
              title="No completed tasks in the last 7 days"
              description="Complete tasks in your workspace to populate daily delivery throughput."
            />
          ) : (
            <div className="grid grid-cols-7 gap-3 items-end h-52 pt-6">
              {dailyVelocity.map((bar) => {
                const heightPct = bar.count === 0 ? 4 : Math.max(14, Math.round((bar.count / maxCount) * 100));
                const isPeak = bar.count > 0 && bar.count === maxCount;
                const isHovered = hoveredDate === bar.date;
                const barColor =
                  bar.count === 0
                    ? 'bg-light-surface-container dark:bg-dark-surface-container'
                    : bar.isWeekend
                      ? 'bg-brand-emerald'
                      : isPeak
                        ? 'bg-brand-indigo'
                        : 'bg-brand-indigo/75';

                return (
                  <div
                    key={bar.date}
                    onMouseEnter={() => setHoveredDate(bar.date)}
                    onMouseLeave={() => setHoveredDate(null)}
                    className="flex flex-col items-center gap-2 h-full justify-end"
                  >
                    <span
                      className={`font-caption text-caption tabular-nums transition-opacity ${
                        isHovered || isPeak
                          ? 'opacity-100 text-light-on-surface dark:text-dark-on-surface'
                          : 'opacity-0'
                      }`}
                    >
                      {bar.count}
                    </span>
                    <div className="w-full flex-1 flex items-end justify-center">
                      <div
                        style={{ height: `${heightPct}%` }}
                        className={`w-full max-w-10 rounded-t-sm transition-all ${barColor}`}
                        title={`${bar.day} (${bar.date}): ${bar.count} completed`}
                      />
                    </div>
                    <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {bar.day}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Activity Feed */}
        <section className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4">
          <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
            Activity log
          </h2>
          {activities.length === 0 ? (
            <EmptyState
              compact
              icon={<Activity className="w-5 h-5" strokeWidth={1.5} />}
              title="No activity recorded yet"
              description="Workspace actions such as creating projects or completing tasks appear here."
            />
          ) : (
            <div className="flex flex-col gap-3.5">
              {activities.slice(0, 8).map((act) => (
                <div key={act.id} className="flex items-start gap-2.5">
                  <Avatar src={act.actorAvatar} name={act.actorName} size="sm" />
                  <div className="min-w-0">
                    <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                      {act.message}
                    </p>
                    <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {formatActivityTimestamp(act.createdAt)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
