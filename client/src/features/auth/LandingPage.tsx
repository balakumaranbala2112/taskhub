import {
  ArrowRight,
  BarChart3,
  CheckSquare,
  Kanban,
  LayoutDashboard,
  Moon,
  Sparkles,
  Sun,
  Zap,
} from 'lucide-react';
import { Avatar } from '../../components/ui/Avatar';
import { PriorityBadge } from '../../components/ui/StatusBadge';

const LANDING_AVATARS = {
  sofia:
    'https://lh3.googleusercontent.com/aida/ALJJyrCtBbTtpNSwxMNkF14Lm_zqVKLihvJmU1txXv0jgUYBVOS7S82F6dwLLkbSigxBrVjauD-dAJ-hpJkyMsK7nOyLqIsWB_tMFy-DRXs5r8VdmblRzhKZgaV2te9-XA7MekrsoyzTnB1054g4M3ONXVX9YBGPmFecwVP81PhUpjbt8Ug6C54sRDEiVhK5RRD-wkPrD2OOjXW6zlSQqGypQ5eNRFk5q34Y3b8qc9AvXT_ZDtn_kDKg',
  alex:
    'https://lh3.googleusercontent.com/aida/ALJJyrC7TNVq8X6QKK0-IkXRpGou7OSG_MonZAQzOkA0-3p6e5t1DZZpkCOWOmoVkg5vfUVH-HgqRoN1SH_LPGmBbYgp4Ont63_fpEcdFvy4TOhhySYaRJBl6NI2Z5mXoEW6I5CjkoKZfdkoPH1D29kxZyEv7qlLF5j6OVYGNl88rzZrtNWkoEOJMY_3MgDm299bH-w460FXbwsj0YzwObvBzKSEXW1_QM53SL5faiYkGEP0VxtzKg',
  maya:
    'https://lh3.googleusercontent.com/aida/ALJJyrAjLP4tYLeZpII0IVysuDM8uE0GLoiKJqrxVHmOrSahHspCGbo_gRDkGGk7Q_WPMNFRbyYchzz-ucQ8QfvH46fmkFOrLc7FDRRCbtOVMOksW5TvUBj9U3B0eI_cCsMVvezthJQS6N83P4Ftmuux0Nz5qG5Qpz8XMjXc-J8rIVizzDD5Z7Tbgce4gsE0irn6xXdwfJMPJ96KTn07ATjbcMUYTOS_gS7xxuptvCji5NM2KF9qShw',
  liam:
    'https://lh3.googleusercontent.com/aida/ALJJyrCt5FRBiI1S0BrsL3nH7Sm-4qrePGD3Tf1z3pVgxd-sqElgHFOpAPBoTVUZPdKyTDBjAMXAqD75mp4LbPWbEgpLuzeNNqLggY7A4ZWaVWAm9lqUSaBV1sgahkZHeuhIEE5gC9YJSfbbXxMhnXxvQ6X4SZGql-comg1phhK6zBZxVv66Op5Zr0a4J3tBhYRtdWj9E89iKlnad4_F0MmXO9ajtAWPwMnex2V5WQ206lr64Zcl8g',
};

interface LandingPageProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenAuth: (mode?: 'signin' | 'signup') => void;
  onEnterWorkspace: () => void;
  launchingDemo: boolean;
}

export function LandingPage({
  isDark,
  onToggleTheme,
  onOpenAuth,
  onEnterWorkspace,
  launchingDemo,
}: LandingPageProps) {
  return (
    <div className="min-h-screen bg-light-background dark:bg-dark-background text-light-on-surface dark:text-dark-on-surface font-body antialiased transition-colors duration-state-change">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl h-16 flex items-center justify-between gap-gutter-md">
          <a href="#top" className="flex items-center gap-gutter-sm shrink-0">
            <span className="w-8 h-8 rounded bg-gradient-to-b from-brand-indigo to-light-primary flex items-center justify-center text-light-on-primary shadow-sm">
              <CheckSquare className="w-4 h-4" strokeWidth={1.75} />
            </span>
            <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
              TaskHub
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-gutter-xl" aria-label="Primary">
            <a
              href="#features"
              className="font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors whitespace-nowrap"
            >
              Features
            </a>
            <a
              href="#workflow"
              className="font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors whitespace-nowrap"
            >
              Workflow
            </a>
            <a
              href="#pricing"
              className="font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors whitespace-nowrap"
            >
              Pricing
            </a>
          </nav>

          <div className="flex items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle light or dark mode"
              className="inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4" strokeWidth={1.5} /> : <Moon className="w-4 h-4" strokeWidth={1.5} />}
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('signin')}
              className="hidden sm:inline-flex items-center justify-center px-gutter-md py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors whitespace-nowrap cursor-pointer"
            >
              <span className="font-label text-label-lg">Sign in</span>
            </button>
            <button
              type="button"
              disabled={launchingDemo}
              onClick={onEnterWorkspace}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-gradient-to-b from-brand-indigo-deep to-light-primary dark:from-brand-indigo dark:to-brand-indigo-deep text-light-on-primary shadow-sm hover:opacity-95 transition-opacity whitespace-nowrap cursor-pointer"
            >
              <span className="font-label text-label-lg">
                {launchingDemo ? 'Opening...' : 'Start free'}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl pt-section pb-section">
          <div className="max-w-3xl mx-auto text-center flex flex-col items-center gap-gutter-lg">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container">
              <Sparkles className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
              <span className="font-label text-label-md">Built for calm, focused teams</span>
            </span>

            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
              Ship work with clarity, not workspace clutter.
            </h1>

            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose text-pretty">
              TaskHub brings keyboard-first speed, clean project boards, and calm daily planning into
              one fast workspace for individuals and small teams.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-gutter-md pt-gutter-xs">
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="inline-flex items-center justify-center gap-gutter-sm px-5 py-2.5 rounded bg-gradient-to-b from-brand-indigo-deep to-light-primary dark:from-brand-indigo dark:to-brand-indigo-deep text-light-on-primary shadow-sm hover:opacity-95 transition-opacity whitespace-nowrap cursor-pointer"
              >
                <span className="font-label text-label-lg">Create free workspace</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled={launchingDemo}
                onClick={onEnterWorkspace}
                className="inline-flex items-center justify-center gap-gutter-sm px-5 py-2.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors whitespace-nowrap cursor-pointer"
              >
                <LayoutDashboard className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                <span className="font-label text-label-lg">
                  {launchingDemo ? 'Loading workspace...' : 'View live workspace'}
                </span>
              </button>
            </div>
          </div>

          {/* Product Preview Card */}
          <div className="mt-section rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shadow-lg overflow-hidden">
            <div className="px-gutter-lg py-3 border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-brand-rose/70" />
                <span className="w-2.5 h-2.5 rounded-full bg-brand-amber/70" />
                <span className="w-2.5 h-2.5 rounded-full bg-brand-emerald/70" />
                <span className="ml-2 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  TaskHub · Q4 Product Launch
                </span>
              </div>
              <button
                type="button"
                onClick={onEnterWorkspace}
                className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary tabular-nums cursor-pointer"
              >
                Press ⌘K to jump
              </button>
            </div>

            <div className="p-gutter-lg grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
              {/* Column 1 */}
              <div className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-md flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                    To Do
                  </span>
                  <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    2
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onEnterWorkspace}
                  className="text-left rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all duration-card-lift flex flex-col gap-gutter-sm cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <PriorityBadge priority="High" />
                    <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      Dec 14
                    </span>
                  </div>
                  <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    Finalize onboarding checklist copy
                  </p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Growth
                    </span>
                    <Avatar src={LANDING_AVATARS.sofia} name="Sofia Chen" size="xs" ring />
                  </div>
                </button>
              </div>

              {/* Column 2 */}
              <div className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-md flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                    In Progress
                  </span>
                  <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    3
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onEnterWorkspace}
                  className="text-left rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all duration-card-lift flex flex-col gap-gutter-sm cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <PriorityBadge priority="Medium" />
                    <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      Dec 15
                    </span>
                  </div>
                  <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    Keyboard shortcut palette (⌘K)
                  </p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Core App
                    </span>
                    <div className="flex -space-x-2">
                      <Avatar src={LANDING_AVATARS.alex} name="Alex Rivera" size="xs" ring />
                      <Avatar src={LANDING_AVATARS.maya} name="Maya Lin" size="xs" ring />
                    </div>
                  </div>
                </button>
              </div>

              {/* Column 3 */}
              <div className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-md flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                    Completed
                  </span>
                  <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    5
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onEnterWorkspace}
                  className="text-left rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all duration-card-lift flex flex-col gap-gutter-sm cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <PriorityBadge priority="Low" status="Completed" doneLabel="Done" />
                    <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      Dec 12
                    </span>
                  </div>
                  <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    Release dark mode token contrast audit
                  </p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Design System
                    </span>
                    <Avatar src={LANDING_AVATARS.liam} name="Liam Vance" size="xs" ring />
                  </div>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl pb-section">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            <article className="h-full rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
              <div className="w-9 h-9 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container flex items-center justify-center">
                <Zap className="w-4 h-4" strokeWidth={1.5} />
              </div>
              <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Instant command palette
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                Create tasks, switch projects, or filter by priority in milliseconds with ⌘K.
              </p>
            </article>

            <article className="h-full rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
              <div className="w-9 h-9 rounded bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container flex items-center justify-center">
                <Kanban className="w-4 h-4" strokeWidth={1.5} />
              </div>
              <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                List, board &amp; calendar
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                Toggle between structured lists, Kanban columns, and weekly schedules without losing
                context.
              </p>
            </article>

            <article className="h-full rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
              <div className="w-9 h-9 rounded bg-light-warning-container dark:bg-dark-warning-container text-light-on-warning-container dark:text-dark-on-warning-container flex items-center justify-center">
                <BarChart3 className="w-4 h-4" strokeWidth={1.5} />
              </div>
              <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Calm team analytics
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                Track weekly velocity, spot overdue bottlenecks early, and keep sprints predictable.
              </p>
            </article>
          </div>
        </section>

        {/* Pricing / CTA Strip */}
        <section id="pricing" className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl pb-section">
          <div
            id="workflow"
            className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-lg"
          >
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                Free for individuals. $8/user for small teams.
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Start in seconds with unlimited tasks, light &amp; dark themes, and full team
                collaboration.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenAuth('signup')}
              className="inline-flex items-center justify-center gap-gutter-sm px-5 py-2.5 rounded bg-gradient-to-b from-brand-indigo-deep to-light-primary dark:from-brand-indigo dark:to-brand-indigo-deep text-light-on-primary shadow-sm hover:opacity-95 transition-opacity shrink-0 whitespace-nowrap cursor-pointer"
            >
              <span className="font-label text-label-lg">Get started free</span>
            </button>
          </div>
        </section>
      </main>

      <footer className="border-t border-light-outline-variant dark:border-dark-outline-variant py-gutter-lg">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl flex flex-col sm:flex-row items-center justify-between gap-gutter-md">
          <p className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
            © 2026 TaskHub Inc. Calm productivity for modern teams.
          </p>
          <div className="flex items-center gap-gutter-lg">
            <a
              href="#features"
              className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
            >
              Privacy
            </a>
            <a
              href="#workflow"
              className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
            >
              Terms
            </a>
            <a
              href="#pricing"
              className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
            >
              Changelog
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
