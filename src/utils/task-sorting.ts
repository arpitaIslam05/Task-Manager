import type { Task } from '@/types/task';

function getDeadlineTime(task: Task) {
  const deadlineTime = new Date(task.deadline).getTime();
  return Number.isNaN(deadlineTime) ? Number.POSITIVE_INFINITY : deadlineTime;
}

export function sortTasksByDeadline(tasks: Task[]) {
  return [...tasks].sort((firstTask, secondTask) => {
    if (firstTask.status === 'done' && secondTask.status !== 'done') {
      return 1;
    }

    if (firstTask.status !== 'done' && secondTask.status === 'done') {
      return -1;
    }

    return getDeadlineTime(firstTask) - getDeadlineTime(secondTask);
  });
}
