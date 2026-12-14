import type { ProjectStatus } from '../models/Project.ts';
import type { ISubtask, ITaskComment, TaskPriority, TaskStatus } from '../models/Task.ts';
import type { IWorkspaceMember } from '../models/Workspace.ts';

function offsetIsoDate(daysOffset: number): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + daysOffset);
  return date.toISOString().slice(0, 10);
}

function offsetIsoTimestamp(hoursOffset: number): string {
  const date = new Date(Date.now() + hoursOffset * 60 * 60 * 1000);
  return date.toISOString();
}

export function buildDemoMembers(demoOwnerId: string): IWorkspaceMember[] {
  return [
    {
      id: demoOwnerId,
      name: 'Alex Rivera',
      email: 'alex@taskhub.io',
      role: 'Product Lead',
      avatar: '',
    },
    {
      id: 'demo-member-sofia',
      name: 'Sofia Chen',
      email: 'sofia@taskhub.io',
      role: 'Design Systems',
      avatar: '',
    },
    {
      id: 'demo-member-maya',
      name: 'Maya Lin',
      email: 'maya@taskhub.io',
      role: 'Frontend Engineering',
      avatar: '',
    },
    {
      id: 'demo-member-liam',
      name: 'Liam Vance',
      email: 'liam@taskhub.io',
      role: 'Infrastructure',
      avatar: '',
    },
  ];
}

export interface SeedProjectInput {
  key: string;
  name: string;
  description: string;
  status: ProjectStatus;
  dueDate: string;
  memberIds: string[];
}

export interface SeedTaskInput {
  code: string;
  title: string;
  description: string;
  projectKey: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  assigneeId: string;
  subtasks: ISubtask[];
  comments: ITaskComment[];
  completedAt: string | null;
  createdAtOffsetHours: number;
}

export interface SeedActivityInput {
  actorId: string;
  actorName: string;
  actorAvatar: string;
  message: string;
  createdAt: string;
}

export function buildSeedProjects(demoOwnerId: string): SeedProjectInput[] {
  return [
    {
      key: 'proj-q4-launch',
      name: 'Q4 Product Launch',
      description: 'Onboarding polish, pricing page refresh, and release notes for v2.4.',
      status: 'On track',
      dueDate: offsetIsoDate(7),
      memberIds: [demoOwnerId, 'demo-member-sofia'],
    },
    {
      key: 'proj-core-perf',
      name: 'Core App Performance',
      description: 'Sub-50ms command palette indexing and optimistic board updates.',
      status: 'In review',
      dueDate: offsetIsoDate(11),
      memberIds: ['demo-member-maya', 'demo-member-liam'],
    },
    {
      key: 'proj-billing-v2',
      name: 'Billing & Webhooks v2',
      description: 'Automated seat proration and retry queues for team upgrades.',
      status: 'At risk',
      dueDate: offsetIsoDate(3),
      memberIds: ['demo-member-liam', demoOwnerId],
    },
  ];
}

export function buildSeedTasks(demoOwnerId: string): SeedTaskInput[] {
  return [
    {
      code: 'TH-141',
      title: 'Finalize onboarding checklist copy',
      description:
        'Tighten first-run empty states and checklist instructions so new teams reach their first board within 90 seconds.',
      projectKey: 'proj-q4-launch',
      status: 'To Do',
      priority: 'High',
      dueDate: offsetIsoDate(1),
      assigneeId: 'demo-member-sofia',
      subtasks: [
        { id: 'st-1', title: 'Audit welcome modal microcopy', completed: true },
        { id: 'st-2', title: 'Align checklist CTA labels with landing page', completed: false },
      ],
      comments: [
        {
          id: 'cm-1',
          authorId: 'demo-member-sofia',
          authorName: 'Sofia Chen',
          authorAvatar: '',
          text: 'Drafted two shorter variants for step 2—ready for quick sign-off.',
          createdAt: offsetIsoTimestamp(-4),
        },
      ],
      completedAt: null,
      createdAtOffsetHours: -72,
    },
    {
      code: 'TH-142',
      title: 'Keyboard shortcut palette (⌘K)',
      description:
        'Implement global ⌘K command modal allowing instant navigation across projects, quick task creation, and priority filtering.',
      projectKey: 'proj-core-perf',
      status: 'In Progress',
      priority: 'Medium',
      dueDate: offsetIsoDate(2),
      assigneeId: 'demo-member-maya',
      subtasks: [
        { id: 'st-101', title: 'Fuzzy search index for tasks & projects', completed: true },
        { id: 'st-102', title: 'Keyboard arrow navigation & Escape close', completed: true },
        { id: 'st-103', title: 'Add recent searches persistence', completed: false },
      ],
      comments: [
        {
          id: 'cm-101',
          authorId: demoOwnerId,
          authorName: 'Alex Rivera',
          authorAvatar: '',
          text: "Let's make sure Shift+C creates a task directly from the palette.",
          createdAt: offsetIsoTimestamp(-6),
        },
      ],
      completedAt: null,
      createdAtOffsetHours: -60,
    },
    {
      code: 'TH-143',
      title: 'Review Q4 billing webhooks',
      description:
        'Verify idempotency keys and exponential retry policies for seat-upgrade webhook callbacks.',
      projectKey: 'proj-billing-v2',
      status: 'To Do',
      priority: 'Overdue',
      dueDate: offsetIsoDate(-2),
      assigneeId: 'demo-member-liam',
      subtasks: [
        { id: 'st-201', title: 'Replay failed invoice.paid payloads in staging', completed: true },
        { id: 'st-202', title: 'Add dead-letter alert threshold', completed: false },
      ],
      comments: [],
      completedAt: null,
      createdAtOffsetHours: -96,
    },
    {
      code: 'TH-144',
      title: 'Dark mode token contrast audit',
      description:
        'Verify WCAG AA 4.5:1 text contrast across all slate surfaces, borders, and semantic status containers.',
      projectKey: 'proj-q4-launch',
      status: 'Completed',
      priority: 'Low',
      dueDate: offsetIsoDate(-1),
      assigneeId: demoOwnerId,
      subtasks: [
        { id: 'st-301', title: 'Verify sidebar & top bar hairline contrast', completed: true },
        { id: 'st-302', title: 'Audit danger and warning pills in dark mode', completed: true },
      ],
      comments: [],
      completedAt: offsetIsoTimestamp(-18),
      createdAtOffsetHours: -90,
    },
    {
      code: 'TH-145',
      title: 'API rate-limit tests',
      description: 'Validate Redis fixed-window rate limits across auth and task mutation endpoints.',
      projectKey: 'proj-core-perf',
      status: 'Completed',
      priority: 'Medium',
      dueDate: offsetIsoDate(-4),
      assigneeId: 'demo-member-maya',
      subtasks: [
        { id: 'st-401', title: 'Load test burst requests against Redis counter', completed: true },
      ],
      comments: [],
      completedAt: offsetIsoTimestamp(-72),
      createdAtOffsetHours: -120,
    },
    {
      code: 'TH-146',
      title: 'Sprint sync',
      description: 'Weekly cross-functional sprint checkpoint covering launch readiness and blocker triage.',
      projectKey: 'proj-q4-launch',
      status: 'In Progress',
      priority: 'Medium',
      dueDate: offsetIsoDate(0),
      assigneeId: demoOwnerId,
      subtasks: [],
      comments: [],
      completedAt: null,
      createdAtOffsetHours: -48,
    },
    {
      code: 'TH-147',
      title: 'Billing v2 freeze',
      description: 'Code freeze for automated seat proration and invoice retry worker.',
      projectKey: 'proj-billing-v2',
      status: 'To Do',
      priority: 'High',
      dueDate: offsetIsoDate(3),
      assigneeId: 'demo-member-liam',
      subtasks: [],
      comments: [],
      completedAt: null,
      createdAtOffsetHours: -36,
    },
    {
      code: 'TH-148',
      title: 'QA pass',
      description: 'End-to-end verification of calendar navigation, board transitions, and Redis cache invalidation.',
      projectKey: 'proj-q4-launch',
      status: 'In Progress',
      priority: 'Medium',
      dueDate: offsetIsoDate(5),
      assigneeId: 'demo-member-sofia',
      subtasks: [],
      comments: [],
      completedAt: null,
      createdAtOffsetHours: -30,
    },
    {
      code: 'TH-149',
      title: 'Optimistic Kanban column sync',
      description: 'Ensure drag and status transitions settle quickly while reconciling with MongoDB.',
      projectKey: 'proj-core-perf',
      status: 'Completed',
      priority: 'Medium',
      dueDate: offsetIsoDate(-3),
      assigneeId: 'demo-member-maya',
      subtasks: [],
      comments: [],
      completedAt: offsetIsoTimestamp(-42),
      createdAtOffsetHours: -110,
    },
    {
      code: 'TH-150',
      title: 'Release notes for v2.4',
      description: 'Compile changelog entries and highlight keyboard shortcuts and dark theme refinements.',
      projectKey: 'proj-q4-launch',
      status: 'Completed',
      priority: 'Low',
      dueDate: offsetIsoDate(0),
      assigneeId: 'demo-member-sofia',
      subtasks: [],
      comments: [],
      completedAt: offsetIsoTimestamp(-3),
      createdAtOffsetHours: -50,
    },
  ];
}

export function buildSeedActivities(demoOwnerId: string): SeedActivityInput[] {
  return [
    {
      actorId: demoOwnerId,
      actorName: 'Alex Rivera',
      actorAvatar: '',
      message: 'Alex closed Dark mode token contrast audit',
      createdAt: offsetIsoTimestamp(-2),
    },
    {
      actorId: 'demo-member-maya',
      actorName: 'Maya Lin',
      actorAvatar: '',
      message: 'Maya completed API rate-limit tests',
      createdAt: offsetIsoTimestamp(-5),
    },
    {
      actorId: 'demo-member-sofia',
      actorName: 'Sofia Chen',
      actorAvatar: '',
      message: 'Sofia commented on Finalize onboarding checklist copy',
      createdAt: offsetIsoTimestamp(-8),
    },
    {
      actorId: 'demo-member-maya',
      actorName: 'Maya Lin',
      actorAvatar: '',
      message: 'Maya shipped Optimistic Kanban column sync',
      createdAt: offsetIsoTimestamp(-26),
    },
    {
      actorId: 'demo-member-liam',
      actorName: 'Liam Vance',
      actorAvatar: '',
      message: 'Liam flagged Review Q4 billing webhooks as overdue',
      createdAt: offsetIsoTimestamp(-52),
    },
  ];
}
