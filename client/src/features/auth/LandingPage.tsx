import {
  ArrowRight,
  BarChart3,
  CheckSquare,
  Command,
  Kanban,
  Moon,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { PriorityBadge } from '../../components/ui/StatusBadge';

interface LandingPageProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenAuth: (mode?: 'signin' | 'signup') => void;
  onEnterWorkspace: () => void;
  launchingDemo: boolean;
  isSignedIn: boolean;
}

export function LandingPage({
  isDark,
  onToggleTheme,
  onOpenAuth,
  onEnterWorkspace,
  launchingDemo,
  isSignedIn,
}: LandingPageProps) {
  return (
    <div className="min-h-screen bg-light-background dark:bg-dark-background text-light-on-surface dark:text-dark-on-surface font-body antialiased transition-colors duration-state-change">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-lowest/95 backdrop-blur-sm border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-6xl mx-auto px-4 md:px-8 h-14 flex items-center justify-between gap-4">
          <a href="#top" className="flex items-center gap-2 shrink-0">
            <span className="w-7 h-7 rounded-sm bg-light-primary dark:bg-dark-primary flex items-center justify-center text-light-on-primary dark:text-dark-on-primary">
              <CheckSquare className="w-3.5 h-3.5" strokeWidth={2} />
            </span>
            <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              TaskHub
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-7" aria-label="Primary">
            <a
              href="#capabilities"
              className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors"
            >
              Capabilities
            </a>
            <a
              href="#workflow"
              className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors"
            >
              Workflow
            </a>
            <a
              href="#architecture"
              className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors"
            >
              Security
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle light or dark mode"
              className="inline-flex items-center justify-center w-8 h-8 rounded-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4" strokeWidth={1.6} /> : <Moon className="w-4 h-4" strokeWidth={1.6} />}
            </button>
            {!isSignedIn && (
              <Button variant="secondary" size="sm" onClick={() => onOpenAuth('signin')} className="hidden sm:inline-flex">
                Sign in
              </Button>
            )}
            <Button variant="primary" size="sm" loading={launchingDemo} onClick={onEnterWorkspace}>
              {isSignedIn ? 'Open workspace' : launchingDemo ? 'Opening demo...' : 'Live demo'}
            </Button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero */}
        <section className="max-w-6xl mx-auto px-4 md:px-8 pt-14 pb-12">
          <div className="max-w-2xl flex flex-col gap-5">
            <p className="font-label text-label-md text-light-primary dark:text-dark-primary tracking-wide uppercase">
              Task &amp; Project Workspace
            </p>
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
              Focused execution for teams shipping real work.
            </h1>
            <p className="font-body text-[15px] leading-6 text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-xl">
              Organize projects, manage tasks across list, Kanban, and calendar views, and inspect
              real sprint throughput backed by MongoDB persistence and Redis session security.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button variant="primary" onClick={() => onOpenAuth('signup')}>
                <span>Create account</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </Button>
              <Button variant="secondary" loading={launchingDemo} onClick={onEnterWorkspace}>
                <span>{isSignedIn ? 'Return to dashboard' : launchingDemo ? 'Loading demo...' : 'Explore demo workspace'}</span>
              </Button>
            </div>
          </div>

          {/* Product Surface Preview */}
          <div className="mt-10 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest overflow-hidden">
            <div className="px-4 py-2.5 border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                  Workspace Preview
                </span>
                <span className="text-light-outline dark:text-dark-outline">·</span>
                <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Board &amp; List Sync
                </span>
              </div>
              <button
                type="button"
                onClick={onEnterWorkspace}
                className="font-caption text-caption text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
              >
                Open interactive workspace →
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-light-outline-variant dark:divide-dark-outline-variant">
              {/* Column 1 */}
              <div className="p-4 flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                    To Do
                  </span>
                  <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    TH-141
                  </span>
                </div>
                <div className="rounded-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low p-3 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <PriorityBadge priority="High" />
                    <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Q4 Launch
                    </span>
                  </div>
                  <p className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                    Finalize onboarding checklist copy
                  </p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      1 of 2 subtasks
                    </span>
                    <Avatar name="Sofia Chen" size="xs" />
                  </div>
                </div>
              </div>

              {/* Column 2 */}
              <div className="p-4 flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                    In Progress
                  </span>
                  <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    TH-142
                  </span>
                </div>
                <div className="rounded-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low p-3 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <PriorityBadge priority="Medium" />
                    <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Core App
                    </span>
                  </div>
                  <p className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                    Keyboard shortcut palette (⌘K)
                  </p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      2 of 3 subtasks
                    </span>
                    <Avatar name="Maya Lin" size="xs" />
                  </div>
                </div>
              </div>

              {/* Column 3 */}
              <div className="p-4 flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                    Completed
                  </span>
                  <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    TH-144
                  </span>
                </div>
                <div className="rounded-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low p-3 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <PriorityBadge priority="Low" status="Completed" doneLabel="Done" />
                    <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Design System
                    </span>
                  </div>
                  <p className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                    Dark mode token contrast audit
                  </p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      2 of 2 subtasks
                    </span>
                    <Avatar name="Alex Rivera" size="xs" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Capabilities Grid */}
        <section id="capabilities" className="border-t border-light-outline-variant dark:border-dark-outline-variant">
          <div className="max-w-6xl mx-auto px-4 md:px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 text-light-on-surface dark:text-dark-on-surface">
                <Command className="w-4 h-4 text-light-primary dark:text-dark-primary" strokeWidth={1.75} />
                <h2 className="font-title text-title-md">Command-first navigation</h2>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Search tasks, switch projects, toggle themes, and launch task creation from anywhere
                using <kbd className="font-caption px-1 py-0.5 rounded-sm border border-light-outline-variant dark:border-dark-outline-variant">⌘K</kbd>.
              </p>
            </div>

            <div className="flex flex-col gap-2" id="workflow">
              <div className="flex items-center gap-2 text-light-on-surface dark:text-dark-on-surface">
                <Kanban className="w-4 h-4 text-light-primary dark:text-dark-primary" strokeWidth={1.75} />
                <h2 className="font-title text-title-md">List, board &amp; calendar</h2>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Filter and sort structured task tables, drag items across Kanban status columns, and
                inspect deadlines across a real-time monthly calendar.
              </p>
            </div>

            <div className="flex flex-col gap-2" id="architecture">
              <div className="flex items-center gap-2 text-light-on-surface dark:text-dark-on-surface">
                <BarChart3 className="w-4 h-4 text-light-primary dark:text-dark-primary" strokeWidth={1.75} />
                <h2 className="font-title text-title-md">Accurate workspace telemetry</h2>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Every completion metric, cycle time average, and 7-day velocity bar reflects real
                database records isolated strictly per workspace.
              </p>
            </div>
          </div>
        </section>

        {/* Bottom Workspace Strip */}
        <section className="border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest">
          <div className="max-w-6xl mx-auto px-4 md:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-2 text-light-on-surface dark:text-dark-on-surface">
                <ShieldCheck className="w-4 h-4 text-brand-emerald" strokeWidth={1.75} />
                <h2 className="font-headline text-headline-md">
                  Start with an empty workspace or inspect the live demo.
                </h2>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                New accounts start completely clean. HttpOnly cookie sessions, refresh token rotation,
                and CSRF checks protect every mutation.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <Button variant="secondary" onClick={() => onOpenAuth('signin')}>
                Sign in
              </Button>
              <Button variant="primary" onClick={() => onOpenAuth('signup')}>
                Create account
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-light-outline-variant dark:border-dark-outline-variant py-6">
        <div className="max-w-6xl mx-auto px-4 md:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
            TaskHub · Full-stack TypeScript MERN + Redis workspace
          </p>
          <div className="flex items-center gap-6">
            <a
              href="#capabilities"
              className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
            >
              Capabilities
            </a>
            <a
              href="#workflow"
              className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
            >
              Workflow
            </a>
            <a
              href="#architecture"
              className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
            >
              Security
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
