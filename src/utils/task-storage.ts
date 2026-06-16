import type { Task } from '@/types/task';
import { parseStoredTasks } from '@/utils/task-storage-validation';

const taskStorageKey = 'task-manager.tasks.v1';
let memoryTasks: Task[] | null = null;

function getLocalStorage() {
  if ('localStorage' in globalThis) {
    return globalThis.localStorage;
  }

  return null;
}

export async function loadStoredTasks() {
  try {
    const storage = getLocalStorage();
    const rawTasks = storage?.getItem(taskStorageKey);

    if (!rawTasks) {
      return memoryTasks;
    }

    return parseStoredTasks(rawTasks) ?? memoryTasks;
  } catch {
    return memoryTasks;
  }
}

export async function saveStoredTasks(tasks: Task[]) {
  memoryTasks = tasks;
  getLocalStorage()?.setItem(taskStorageKey, JSON.stringify(tasks));
}
