import type { Task } from '@/types/task';

export const seedTasks: Task[] = [
  {
    id: 'task-1',
    title: 'Create project wireframe',
    description: 'Sketch the main Kanban board layout with three simple columns.',
    status: 'pending',
    assignee: 'Islam',
    requiredTime: '2 hours',
    deadline: '2026-06-12T18:00:00.000Z',
    priority: 'high',
    comments: [
      {
        id: 'comment-1',
        author: 'Islam',
        message: 'Keep the design clean with orange and green accents.',
        createdAt: '2026-06-08T13:20:00.000Z',
      },
    ],
    activity: [
      {
        id: 'activity-1',
        message: 'Task created in Pending.',
        createdAt: '2026-06-08T13:15:00.000Z',
      },
    ],
    reminderAt: '2026-06-12T12:00:00.000Z',
    createdAt: '2026-06-08T13:15:00.000Z',
    updatedAt: '2026-06-08T13:20:00.000Z',
  },
  {
    id: 'task-2',
    title: 'Prepare task data model',
    description: 'Define the fields needed for assignment, deadline, priority, and logs.',
    status: 'pending',
    assignee: 'Nadia',
    requiredTime: '1.5 hours',
    deadline: '2026-06-10T16:00:00.000Z',
    priority: 'medium',
    comments: [],
    activity: [
      {
        id: 'activity-2',
        message: 'Task created in Pending.',
        createdAt: '2026-06-08T13:30:00.000Z',
      },
    ],
    createdAt: '2026-06-08T13:30:00.000Z',
    updatedAt: '2026-06-08T13:30:00.000Z',
  },
  {
    id: 'task-3',
    title: 'Build board layout',
    description: 'Create the first visual version of Pending, Ongoing, and Done boards.',
    status: 'ongoing',
    assignee: 'Islam',
    requiredTime: '3 hours',
    deadline: '2026-06-09T20:00:00.000Z',
    priority: 'high',
    comments: [
      {
        id: 'comment-2',
        author: 'Nadia',
        message: 'Make sure each board has a visible task count.',
        createdAt: '2026-06-08T14:00:00.000Z',
      },
    ],
    activity: [
      {
        id: 'activity-3',
        message: 'Moved from Pending to Ongoing.',
        createdAt: '2026-06-08T14:05:00.000Z',
      },
    ],
    reminderAt: '2026-06-09T10:00:00.000Z',
    createdAt: '2026-06-08T13:40:00.000Z',
    updatedAt: '2026-06-08T14:05:00.000Z',
  },
  {
    id: 'task-4',
    title: 'Read assignment brief',
    description: 'Review the required project features and write the build plan.',
    status: 'done',
    assignee: 'Team',
    requiredTime: '45 minutes',
    deadline: '2026-06-08T12:00:00.000Z',
    priority: 'low',
    comments: [],
    activity: [
      {
        id: 'activity-4',
        message: 'Moved from Ongoing to Done.',
        createdAt: '2026-06-08T12:15:00.000Z',
      },
    ],
    createdAt: '2026-06-08T11:30:00.000Z',
    updatedAt: '2026-06-08T12:15:00.000Z',
  },
];
