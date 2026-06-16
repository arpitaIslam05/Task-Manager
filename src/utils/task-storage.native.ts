import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Task } from '@/types/task';
import { parseStoredTasks } from '@/utils/task-storage-validation';

const taskStorageKey = 'task-manager.tasks.v1';

export async function loadStoredTasks() {
  try {
    const rawTasks = await AsyncStorage.getItem(taskStorageKey);

    if (!rawTasks) {
      return null;
    }

    return parseStoredTasks(rawTasks);
  } catch {
    return null;
  }
}

export async function saveStoredTasks(tasks: Task[]) {
  await AsyncStorage.setItem(taskStorageKey, JSON.stringify(tasks));
}
