import type { ProjectStatus } from '../models/Project.ts';
import type { ISubtask, ITaskComment, TaskPriority, TaskStatus } from '../models/Task.ts';

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
}

export const AVATARS = {
  alex: 'https://lh3.googleusercontent.com/aida/ALJJyrC7TNVq8X6QKK0-IkXRpGou7OSG_MonZAQzOkA0-3p6e5t1DZZpkCOWOmoVkg5vfUVH-HgqRoN1SH_LPGmBbYgp4Ont63_fpEcdFvy4TOhhySYaRJBl6NI2Z5mXoEW6I5CjkoKZfdkoPH1D29kxZyEv7qlLF5j6OVYGNl88rzZrtNWkoEOJMY_3MgDm299bH-w460FXbwsj0YzwObvBzKSEXW1_QM53SL5faiYkGEP0VxtzKg',
  sofia: 'https://lh3.googleusercontent.com/aida/ALJJyrCtBbTtpNSwxMNkF14Lm_zqVKLihvJmU1txXv0jgUYBVOS7S82F6dwLLkbSigxBrVjauD-dAJ-hpJkyMsK7nOyLqIsWB_tMFy-DRXs5r8VdmblRzhKZgaV2te9-XA7MekrsoyzTnB1054g4M3ONXVX9YBGPmFecwVP81PhUpjbt8Ug6C54sRDEiVhK5RRD-wkPrD2OOjXW6zlSQqGypQ5eNRFk5q34Y3b8qc9AvXT_ZDtn_kDKg',
  maya: 'https://lh3.googleusercontent.com/aida/ALJJyrAjLP4tYLeZpII0IVysuDM8uE0GLoiKJqrxVHmOrSahHspCGbo_gRDkGGk7Q_WPMNFRbyYchzz-ucQ8QfvH46fmkFOrLc7FDRRCbtOVMOksW5TvUBj9U3B0eI_cCsMVvezthJQS6N83P4Ftmuux0Nz5qG5Qpz8XMjXc-J8rIVizzDD5Z7Tbgce4gsE0irn6xXdwfJMPJ96KTn07ATjbcMUYTOS_gS7xxuptvCji5NM2KF9qShw',
  liam: 'https://lh3.googleusercontent.com/aida/ALJJyrCt5FRBiI1S0BrsL3nH7Sm-4qrePGD3Tf1z3pVgxd-sqElgHFOpAPBoTVUZPdKyTDBjAMXAqD75mp4LbPWbEgpLuzeNNqLggY7A4ZWaVWAm9lqUSaBV1sgahkZHeuhIEE5gC9YJSfbbXxMhnXxvQ6X4SZGql-comg1phhK6zBZxVv66Op5Zr0a4J3tBhYRtdWj9E89iKlnad4_F0MmXO9ajtAWPwMnex2V5WQ206lr64Zcl8g',
} as const;

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'member-alex',
    name: 'Alex Rivera',
    email: 'alex@taskhub.io',
    role: 'Product Lead · TaskHub Workspace',
    avatar: AVATARS.alex,
  },
  {
    id: 'member-sofia',
    name: 'Sofia Chen',
    email: 'sofia@taskhub.io',
    role: 'Growth Designer · TaskHub Workspace',
    avatar: AVATARS.sofia,
  },
  {
    id: 'member-maya',
    name: 'Maya Lin',
    email: 'maya@taskhub.io',
    role: 'Staff Frontend Engineer · TaskHub Workspace',
    avatar: AVATARS.maya,
  },
  {
    id: 'member-liam',
    name: 'Liam Vance',
    email: 'liam@taskhub.io',
    role: 'Infrastructure Engineer · TaskHub Workspace',
    avatar: AVATARS.liam,
  },
];

export interface SeedProjectInput {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  dueDate: string;
  memberIds: string[];
}

export interface SeedTaskInput {
  id: string;
  code: string;
  title: string;
  description: string;
  projectId: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  assigneeId: string;
  subtasks: ISubtask[];
  comments: ITaskComment[];
  completedAt: string | null;
}

export interface SeedActivityInput {
  actorId: string;
  actorName: string;
  actorAvatar: string;
  message: string;
  createdAt: string;
}

export function buildSeedProjects(): SeedProjectInput[] {
  return [
    {
      id: 'proj-q4-launch',
      name: 'Q4 Product Launch',
      description: 'Onboarding polish, pricing page refresh, and release notes for v2.4.',
      status: 'On track',
      dueDate: '2026-12-20',
      memberIds: ['member-alex', 'member-sofia'],
    },
    {
      id: 'proj-core-perf',
      name: 'Core App Performance',
      description: 'Sub-50ms command palette indexing and optimistic board updates.',
      status: 'In review',
      dueDate: '2026-12-24',
      memberIds: ['member-maya', 'member-liam'],
    },
    {
      id: 'proj-billing-v2',
      name: 'Billing & Webhooks v2',
      description: 'Automated seat proration and retry queues for team upgrades.',
      status: 'At risk',
      dueDate: '2026-12-16',
      memberIds: ['member-liam', 'member-alex'],
    },
  ];
}

export function buildSeedTasks(): SeedTaskInput[] {
  return [
    {
      id: 'task-th-141',
      code: 'TH-141',
      title: 'Finalize onboarding checklist copy',
      description:
        'Tighten first-run empty states and checklist instructions so new teams reach their first board within 90 seconds.',
      projectId: 'proj-q4-launch',
      status: 'To Do',
      priority: 'High',
      dueDate: '2026-12-14',
      assigneeId: 'member-sofia',
      subtasks: [
        { id: 'st-1', title: 'Audit welcome modal microcopy', completed: true },
        { id: 'st-2', title: 'Align checklist CTA labels with landing page', completed: false },
      ],
      comments: [
        {
          id: 'cm-1',
          authorId: 'member-sofia',
          authorName: 'Sofia Chen',
          authorAvatar: AVATARS.sofia,
          text: 'Drafted two shorter variants for step 2—ready for quick sign-off.',
          createdAt: '2026-12-13T09:15:00.000Z',
        },
      ],
      completedAt: null,
    },
    {
      id: 'task-th-142',
      code: 'TH-142',
      title: 'Keyboard shortcut palette (⌘K)',
      description:
        'Implement global ⌘K command modal allowing instant navigation across projects, quick task creation, and priority filtering with arrow-key selection.',
      projectId: 'proj-core-perf',
      status: 'In Progress',
      priority: 'Medium',
      dueDate: '2026-12-15',
      assigneeId: 'member-maya',
      subtasks: [
        { id: 'st-101', title: 'Fuzzy search index for tasks & projects', completed: true },
        { id: 'st-102', title: 'Keyboard arrow navigation & Escape close', completed: true },
        { id: 'st-103', title: 'Add recent searches persistence', completed: false },
      ],
      comments: [
        {
          id: 'cm-101',
          authorId: 'member-alex',
          authorName: 'Alex Rivera',
          authorAvatar: AVATARS.alex,
          text: "Let's make sure Shift+C creates a task directly from the palette.",
          createdAt: '2026-12-13T08:15:00.000Z',
        },
      ],
      completedAt: null,
    },
    {
      id: 'task-th-143',
      code: 'TH-143',
      title: 'Review Q4 billing webhooks',
      description:
        'Verify idempotency keys and exponential retry policies for seat-upgrade webhook callbacks.',
      projectId: 'proj-billing-v2',
      status: 'To Do',
      priority: 'Overdue',
      dueDate: '2026-12-11',
      assigneeId: 'member-liam',
      subtasks: [
        { id: 'st-201', title: 'Replay failed invoice.paid payloads in staging', completed: true },
        { id: 'st-202', title: 'Add dead-letter alert threshold', completed: false },
      ],
      comments: [],
      completedAt: null,
    },
    {
      id: 'task-th-144',
      code: 'TH-144',
      title: 'Dark mode token contrast audit',
      description:
        'Verify WCAG AA 4.5:1 text contrast across all slate surfaces, borders, and semantic status containers.',
      projectId: 'proj-q4-launch',
      status: 'Completed',
      priority: 'Low',
      dueDate: '2026-12-12',
      assigneeId: 'member-alex',
      subtasks: [
        { id: 'st-301', title: 'Verify sidebar & top bar hairline contrast', completed: true },
        { id: 'st-302', title: 'Audit danger and warning pills in dark mode', completed: true },
      ],
      comments: [],
      completedAt: '2026-12-12T16:30:00.000Z',
    },
    {
      id: 'task-th-145',
      code: 'TH-145',
      title: 'API rate-limit tests',
      description: 'Validate Redis sliding-window rate limits across auth and task mutation endpoints.',
      projectId: 'proj-core-perf',
      status: 'Completed',
      priority: 'Medium',
      dueDate: '2026-12-08',
      assigneeId: 'member-maya',
      subtasks: [
        { id: 'st-401', title: 'Load test burst requests against Redis counter', completed: true },
      ],
      comments: [],
      completedAt: '2026-12-08T15:20:00.000Z',
    },
    {
      id: 'task-th-146',
      code: 'TH-146',
      title: 'Sprint sync',
      description: 'Weekly cross-functional sprint checkpoint covering launch readiness and blocker triage.',
      projectId: 'proj-q4-launch',
      status: 'In Progress',
      priority: 'Medium',
      dueDate: '2026-12-13',
      assigneeId: 'member-alex',
      subtasks: [],
      comments: [],
      completedAt: null,
    },
    {
      id: 'task-th-147',
      code: 'TH-147',
      title: 'Billing v2 freeze',
      description: 'Code freeze for automated seat proration and invoice retry worker.',
      projectId: 'proj-billing-v2',
      status: 'To Do',
      priority: 'High',
      dueDate: '2026-12-16',
      assigneeId: 'member-liam',
      subtasks: [],
      comments: [],
      completedAt: null,
    },
    {
      id: 'task-th-148',
      code: 'TH-148',
      title: 'QA pass',
      description: 'End-to-end verification of calendar navigation, board transitions, and Redis cache invalidation.',
      projectId: 'proj-q4-launch',
      status: 'In Progress',
      priority: 'Medium',
      dueDate: '2026-12-18',
      assigneeId: 'member-sofia',
      subtasks: [],
      comments: [],
      completedAt: null,
    },
    {
      id: 'task-th-149',
      code: 'TH-149',
      title: 'Optimistic Kanban column sync',
      description: 'Ensure drag and status transitions settle within 120ms while reconciling with MongoDB.',
      projectId: 'proj-core-perf',
      status: 'Completed',
      priority: 'Medium',
      dueDate: '2026-12-10',
      assigneeId: 'member-maya',
      subtasks: [],
      comments: [],
      completedAt: '2026-12-10T18:00:00.000Z',
    },
    {
      id: 'task-th-150',
      code: 'TH-150',
      title: 'Release notes for v2.4',
      description: 'Compile changelog entries and highlight keyboard shortcuts and dark theme refinements.',
      projectId: 'proj-q4-launch',
      status: 'Completed',
      priority: 'Low',
      dueDate: '2026-12-13',
      assigneeId: 'member-sofia',
      subtasks: [],
      comments: [],
      completedAt: '2026-12-13T10:05:00.000Z',
    },
  ];
}

export function buildSeedActivities(): SeedActivityInput[] {
  return [
    {
      actorId: 'member-alex',
      actorName: 'Alex Rivera',
      actorAvatar: AVATARS.alex,
      message: 'Alex closed Dark mode contrast audit',
      createdAt: '2026-12-13T10:15:00.000Z',
    },
    {
      actorId: 'member-maya',
      actorName: 'Maya Lin',
      actorAvatar: AVATARS.maya,
      message: 'Maya completed API rate-limit tests',
      createdAt: '2026-12-13T09:57:00.000Z',
    },
    {
      actorId: 'member-sofia',
      actorName: 'Sofia Chen',
      actorAvatar: AVATARS.sofia,
      message: 'Sofia commented on Onboarding copy',
      createdAt: '2026-12-13T09:15:00.000Z',
    },
    {
      actorId: 'member-maya',
      actorName: 'Maya Lin',
      actorAvatar: AVATARS.maya,
      message: 'Maya shipped ⌘K fuzzy search',
      createdAt: '2026-12-12T16:40:00.000Z',
    },
    {
      actorId: 'member-liam',
      actorName: 'Liam Vance',
      actorAvatar: AVATARS.liam,
      message: 'Liam updated Billing webhook retries',
      createdAt: '2026-12-11T14:10:00.000Z',
    },
  ];
}
