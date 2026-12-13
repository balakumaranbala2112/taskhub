import { useState } from 'react';
import { Calendar } from 'lucide-react';
import { Avatar } from '../../components/ui/Avatar';
import { formatActivityTimestamp } from '../../lib/format';
import type { AnalyticsData } from '../../types';

interface AnalyticsPageProps {
  data: AnalyticsData | null;
}

export function AnalyticsPage({ data }: AnalyticsPageProps) {
  const [hoveredDay, setHoveredDay] = useState<string | null>(null);

  const rangeLabel = data?.rangeLabel ?? 'Dec 7 – Dec 13';
  const metrics = data?.metrics ?? {
    completionRate: 89,
    completionDelta: '+6%',
    averageCycleTime: '1.4d',
    cycleDelta: '-0.3d faster',
    tasksShipped: 38,
    memberCount: 4,
  };
  const peakLabel = data?.peakLabel ?? 'Peak: 9 tasks (Thu)';
  const dailyVelocity = data?.dailyVelocity ?? [
    { day: 'Mon', count: 5, isWeekend: false },
    { day: 'Tue', count: 7, isWeekend: false },
    { day: 'Wed', count: 6, isWeekend: false },
    { day: 'Thu', count: 9, isWeekend: false },
    { day: 'Fri', count: 7, isWeekend: false },
    { day: 'Sat', count: 3, isWeekend: true },
    { day: 'Sun', count: 4, isWeekend: true },
  ];
  const activities = data?.activities ?? [];

  const maxCount = Math.max(...dailyVelocity.map((d) => d.count), 1);

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto p-gutter-md md:p-gutter-xl flex flex-col gap-gutter-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Analytics &amp; Activity
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Team throughput and completion trends over the past 7 days
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low font-label text-label-md text-light-on-surface dark:text-dark-on-surface self-start sm:self-auto whitespace-nowrap">
          <Calendar className="w-3.5 h-3.5" strokeWidth={1.5} />
          <span>{rangeLabel}</span>
        </span>
      </div>

      {/* Summary Metrics */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch">
        <article className="h-full rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Completion rate
          </span>
          <div className="flex items-center justify-between">
            <span className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {metrics.completionRate}%
            </span>
            <span className="font-label text-label-md text-light-success dark:text-dark-success tabular-nums">
              {metrics.completionDelta}
            </span>
          </div>
        </article>

        <article className="h-full rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Average cycle time
          </span>
          <div className="flex items-center justify-between">
            <span className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {metrics.averageCycleTime}
            </span>
            <span className="font-label text-label-md text-light-success dark:text-dark-success tabular-nums">
              {metrics.cycleDelta}
            </span>
          </div>
        </article>

        <article className="h-full rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Tasks shipped
          </span>
          <div className="flex items-center justify-between">
            <span className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {metrics.tasksShipped}
            </span>
            <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Across {metrics.memberCount} members
            </span>
          </div>
        </article>
      </section>

      {/* Weekly Velocity Chart + Activity Log */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
        <section className="lg:col-span-2 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              Tasks completed per day
            </h2>
            <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {peakLabel}
            </span>
          </div>

          <div className="grid grid-cols-7 gap-gutter-sm items-end h-48 pt-6">
            {dailyVelocity.map((bar) => {
              const heightPct = Math.max(16, Math.round((bar.count / maxCount) * 100));
              const isPeak = bar.count === maxCount;
              const isHovered = hoveredDay === bar.day;
              const barColor = bar.isWeekend
                ? bar.day === 'Sun'
                  ? 'bg-brand-emerald'
                  : 'bg-brand-emerald/80'
                : isPeak
                  ? 'bg-brand-indigo'
                  : 'bg-brand-indigo/80';

              return (
                <div
                  key={bar.day}
                  onMouseEnter={() => setHoveredDay(bar.day)}
                  onMouseLeave={() => setHoveredDay(null)}
                  className="flex flex-col items-center gap-2 h-full justify-end relative"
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
                      className={`w-full max-w-10 rounded-t transition-all duration-200 ${barColor} ${
                        isHovered ? 'opacity-100 scale-x-105' : 'opacity-95'
                      }`}
                    />
                  </div>
                  <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {bar.day}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
            Activity log
          </h2>
          <div className="flex flex-col gap-gutter-md">
            {activities.slice(0, 6).map((act) => (
              <div key={act.id} className="flex items-start gap-gutter-sm">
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
        </section>
      </div>
    </main>
  );
}
