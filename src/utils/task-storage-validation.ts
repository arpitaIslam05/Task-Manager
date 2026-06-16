import type { ActivityLog, BoardStatus, Task, TaskComment, TaskPriority } from '@/types/task';

const boardStatuses: BoardStatus[] = ['pending', 'ongoing', 'done'];
const taskPriorities: TaskPriority[] = ['low', 'medium', 'high'];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

function isBoardStatus(value: unknown): value is BoardStatus {
  return isString(value) && boardStatuses.includes(value as BoardStatus);
}

function isTaskPriority(value: unknown): value is TaskPriority {
  return isString(value) && taskPriorities.includes(value as TaskPriority);
}

function isActivityLog(value: unknown): value is ActivityLog {
  return (
    isRecord(value) &&
    isString(value.id) &&
    isString(value.message) &&
    isString(value.createdAt)
  );
}

function isTaskComment(value: unknown): value is TaskComment {
  return (
    isRecord(value) &&
    isString(value.id) &&
    isString(value.author) &&
    isString(value.message) &&
    isString(value.createdAt)
  );
}

function isTask(value: unknown): value is Task {
  return (
    isRecord(value) &&
    isString(value.id) &&
    isString(value.title) &&
    isString(value.description) &&
    isBoardStatus(value.status) &&
    isString(value.assignee) &&
    isString(value.requiredTime) &&
    isString(value.deadline) &&
    isTaskPriority(value.priority) &&
    Array.isArray(value.comments) &&
    value.comments.every(isTaskComment) &&
    Array.isArray(value.activity) &&
    value.activity.every(isActivityLog) &&
    (value.reminderAt === undefined || isString(value.reminderAt)) &&
    (value.reminderNotificationId === undefined || isString(value.reminderNotificationId)) &&
    isString(value.createdAt) &&
    isString(value.updatedAt)
  );
}

export function parseStoredTasks(rawTasks: string | null | undefined) {
  if (!rawTasks) {
    return null;
  }

  try {
    const parsedTasks: unknown = JSON.parse(rawTasks);

    return Array.isArray(parsedTasks) && parsedTasks.every(isTask) ? parsedTasks : null;
  } catch {
    return null;
  }
}
