import { Colors } from '@/constants/theme';
import type { Task } from '@/types/task';

export type DeadlineState = 'completed' | 'overdue' | 'today' | 'soon' | 'safe';

const oneDayInMs = 24 * 60 * 60 * 1000;

export function getDeadlineState(task: Task): DeadlineState {
  if (task.status === 'done') {
    return 'completed';
  }

  const deadlineTime = new Date(task.deadline).getTime();

  if (Number.isNaN(deadlineTime)) {
    return 'safe';
  }

  const timeLeft = deadlineTime - Date.now();

  if (timeLeft < 0) {
    return 'overdue';
  }

  if (timeLeft <= oneDayInMs) {
    return 'today';
  }

  if (timeLeft <= oneDayInMs * 3) {
    return 'soon';
  }

  return 'safe';
}

export function getDeadlineLabel(state: DeadlineState) {
  if (state === 'completed') {
    return 'Completed';
  }

  if (state === 'overdue') {
    return 'Overdue';
  }

  if (state === 'today') {
    return 'Due today';
  }

  if (state === 'soon') {
    return 'Due soon';
  }

  return 'On track';
}

export function getDeadlineColors(state: DeadlineState) {
  if (state === 'completed') {
    return {
      background: Colors.light.successSoft,
      border: Colors.light.completedBorder,
      text: Colors.light.successDeep,
    };
  }

  if (state === 'overdue') {
    return {
      background: Colors.light.dangerSoft,
      border: Colors.light.danger,
      text: Colors.light.danger,
    };
  }

  if (state === 'today') {
    return {
      background: '#FFF7ED',
      border: Colors.light.primary,
      text: Colors.light.primaryDeep,
    };
  }

  if (state === 'soon') {
    return {
      background: Colors.light.primarySoft,
      border: Colors.light.warning,
      text: Colors.light.primaryDeep,
    };
  }

  return {
    background: Colors.light.backgroundElement,
    border: Colors.light.border,
    text: Colors.light.textSecondary,
  };
}
