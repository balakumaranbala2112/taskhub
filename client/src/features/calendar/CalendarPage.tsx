import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import type { ProjectItem, TaskItem } from '../../types';

interface CalendarPageProps {
  tasks: TaskItem[];
  projects: ProjectItem[];
  onOpenTask: (task: TaskItem) => void;
  onSelectProject: (project: ProjectItem) => void;
  onCreateTaskOnDate: (isoDate: string) => void;
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const TODAY_ISO = '2026-12-13';

function toIsoDate(year: number, monthIndex: number, day: number): string {
  const m = String(monthIndex + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

function getTaskChipClass(task: TaskItem): string {
  if (task.status === 'Completed') {
    return 'bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container';
  }
  if (task.priority === 'High' || task.priority === 'Overdue') {
    return 'bg-light-danger-container dark:bg-dark-danger-container text-light-on-danger-container dark:text-dark-on-danger-container';
  }
  if (task.priority === 'Medium') {
    return 'bg-light-warning-container dark:bg-dark-warning-container text-light-on-warning-container dark:text-dark-on-warning-container';
  }
  return 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container';
}

export function CalendarPage({
  tasks,
  projects,
  onOpenTask,
  onSelectProject,
  onCreateTaskOnDate,
}: CalendarPageProps) {
  const [year, setYear] = useState(2026);
  const [month, setMonth] = useState(11);

  const cells = useMemo(() => {
    const firstOfMonth = new Date(Date.UTC(year, month, 1));
    const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    const startOffset = (firstOfMonth.getUTCDay() + 6) % 7;

    const prevMonthDate = new Date(Date.UTC(year, month, 0));
    const prevMonthDays = prevMonthDate.getUTCDate();
    const prevYear = prevMonthDate.getUTCFullYear();
    const prevMonth = prevMonthDate.getUTCMonth();

    const list: Array<{ iso: string; dayNum: number; inCurrentMonth: boolean }> = [];

    for (let i = startOffset - 1; i >= 0; i--) {
      const d = prevMonthDays - i;
      list.push({ iso: toIsoDate(prevYear, prevMonth, d), dayNum: d, inCurrentMonth: false });
    }

    for (let d = 1; d <= daysInMonth; d++) {
      list.push({ iso: toIsoDate(year, month, d), dayNum: d, inCurrentMonth: true });
    }

    const remainder = list.length % 7;
    if (remainder !== 0) {
      const nextMonthDate = new Date(Date.UTC(year, month + 1, 1));
      const nextYear = nextMonthDate.getUTCFullYear();
      const nextMonth = nextMonthDate.getUTCMonth();
      for (let d = 1; d <= 7 - remainder; d++) {
        list.push({ iso: toIsoDate(nextYear, nextMonth, d), dayNum: d, inCurrentMonth: false });
      }
    }

    return list;
  }, [year, month]);

  const handlePrevMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  const handleToday = () => {
    setYear(2026);
    setMonth(11);
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto p-gutter-md md:p-gutter-xl flex flex-col gap-gutter-lg">
      {/* Calendar Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            {MONTH_NAMES[month]} {year}
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Upcoming deadlines and sprint milestones
          </p>
        </div>

        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={handleToday}
            className="px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors cursor-pointer"
          >
            Today
          </button>
          <button
            type="button"
            onClick={handlePrevMonth}
            aria-label="Previous month"
            className="p-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={handleNextMonth}
            aria-label="Next month"
            className="p-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <section className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant shadow-sm overflow-x-auto">
        <div className="min-w-[720px]">
          <div className="grid grid-cols-7 border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-center"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 divide-x divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            {cells.map((cell) => {
              const isToday = cell.iso === TODAY_ISO;
              const dayTasks = tasks.filter((t) => t.dueDate === cell.iso);
              const dayProjects = projects.filter((p) => p.dueDate === cell.iso);

              return (
                <div
                  key={cell.iso}
                  className={`group min-h-28 p-2 flex flex-col gap-1.5 ${
                    isToday
                      ? 'bg-light-primary-container/25 dark:bg-dark-primary-container/25'
                      : !cell.inCurrentMonth
                        ? 'bg-light-surface-container-low/40 dark:bg-dark-surface-container-low/40 opacity-60'
                        : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    {isToday ? (
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md tabular-nums">
                        {cell.dayNum}
                      </span>
                    ) : (
                      <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        {cell.dayNum}
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => onCreateTaskOnDate(cell.iso)}
                      aria-label={`Add task on ${cell.iso}`}
                      className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-0.5 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-opacity cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                    </button>
                  </div>

                  {dayTasks.map((task) => (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => onOpenTask(task)}
                      className={`w-full text-left px-2 py-1 rounded font-caption text-caption truncate hover:opacity-90 transition-opacity cursor-pointer ${getTaskChipClass(task)}`}
                    >
                      {task.title}
                    </button>
                  ))}

                  {dayProjects.map((project) => (
                    <button
                      key={project.id}
                      type="button"
                      onClick={() => onSelectProject(project)}
                      className="w-full text-left px-2 py-1 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-caption text-caption truncate hover:opacity-90 transition-opacity cursor-pointer"
                    >
                      {project.name}
                    </button>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
