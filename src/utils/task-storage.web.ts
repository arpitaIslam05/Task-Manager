import type { Task } from '@/types/task';

const taskStorageKey = 'task-manager.tasks.v1';

function isTaskArray(value: unknown): value is Task[] {
  return (
    Array.isArray(value) &&
    value.every(
      (task) =>
        typeof task === 'object' &&
        task !== null &&
        'id' in task &&
        'title' in task &&
        'status' in task
    )
  );
}

export async function loadStoredTasks() {
  try {
    const rawTasks = window.localStorage.getItem(taskStorageKey);

    if (!rawTasks) {
      return null;
    }

    const parsedTasks: unknown = JSON.parse(rawTasks);

    return isTaskArray(parsedTasks) ? parsedTasks : null;
  } catch {
    return null;
  }
}

export async function saveStoredTasks(tasks: Task[]) {
  window.localStorage.setItem(taskStorageKey, JSON.stringify(tasks));
}
