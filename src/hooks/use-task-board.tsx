import { createContext, use, useEffect, useRef, useState, type ReactNode } from 'react';

import { seedTasks } from '@/data/seed-tasks';
import type { AddTaskInput, BoardStatus, Task } from '@/types/task';
import {
  cancelTaskReminder,
  canUseTaskReminders,
  scheduleTaskReminder,
} from '@/utils/notifications';
import { loadStoredTasks, saveStoredTasks } from '@/utils/task-storage';

type TaskBoardValue = {
  addComment: (taskId: string, author: string, message: string) => void;
  addTask: (input: AddTaskInput) => Promise<void>;
  moveTask: (taskId: string, nextStatus: BoardStatus) => void;
  tasks: Task[];
};

const TaskBoardContext = createContext<TaskBoardValue | null>(null);

const boardLabels: Record<BoardStatus, string> = {
  pending: 'Pending',
  ongoing: 'Ongoing',
  done: 'Done',
};

function createId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function toIsoDate(value: string) {
  const date = new Date(value.includes('T') ? value : `${value}T12:00:00`);

  if (Number.isNaN(date.getTime())) {
    return new Date().toISOString();
  }

  return date.toISOString();
}

export function TaskBoardProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>(seedTasks);
  const hasHydratedStorage = useRef(false);

  useEffect(() => {
    let isMounted = true;

    async function hydrateTasks() {
      try {
        const storedTasks = await loadStoredTasks();

        if (isMounted && storedTasks) {
          const tasksWithSyncedReminders = await syncStoredTaskReminders(storedTasks);

          if (isMounted) {
            setTasks(tasksWithSyncedReminders);
          }
        }
      } finally {
        hasHydratedStorage.current = true;
      }
    }

    void hydrateTasks();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!hasHydratedStorage.current) {
      return;
    }

    void saveStoredTasks(tasks);
  }, [tasks]);

  async function addTask(input: AddTaskInput) {
    const now = new Date().toISOString();
    const taskBase: Task = {
      id: createId('task'),
      title: input.title.trim(),
      description: input.description.trim(),
      status: input.status,
      assignee: input.assignee.trim(),
      requiredTime: input.requiredTime.trim(),
      deadline: toIsoDate(input.deadline),
      priority: input.priority,
      comments: [],
      activity: [
        {
          id: createId('activity'),
          message: `Task created in ${boardLabels[input.status]}.`,
          createdAt: now,
        },
      ],
      reminderAt: input.reminderAt ? toIsoDate(input.reminderAt) : undefined,
      createdAt: now,
      updatedAt: now,
    };

    const notificationId = await scheduleTaskReminder(taskBase);
    const reminderActivityMessage = getReminderActivityMessage(taskBase, notificationId);
    const task: Task = {
      ...taskBase,
      reminderNotificationId: notificationId,
      activity: reminderActivityMessage
        ? [
            ...taskBase.activity,
            {
              id: createId('activity'),
              message: reminderActivityMessage,
              createdAt: new Date().toISOString(),
            },
          ]
        : taskBase.activity,
    };

    setTasks((currentTasks) => [task, ...currentTasks]);
  }

  function moveTask(taskId: string, nextStatus: BoardStatus) {
    setTasks((currentTasks) =>
      currentTasks.map((task) => {
        if (task.id !== taskId || task.status === nextStatus) {
          return task;
        }

        const now = new Date().toISOString();
        const activity = [
          ...task.activity,
          {
            id: createId('activity'),
            message: `Moved from ${boardLabels[task.status]} to ${boardLabels[nextStatus]}.`,
            createdAt: now,
          },
        ];

        if (nextStatus === 'done' && task.reminderNotificationId) {
          void cancelTaskReminder(task.reminderNotificationId);
          activity.push({
            id: createId('activity'),
            message: 'Reminder notification cancelled because the task was completed.',
            createdAt: now,
          });
        }

        const updatedTask: Task = {
          ...task,
          status: nextStatus,
          activity,
          reminderNotificationId:
            nextStatus === 'done' ? undefined : task.reminderNotificationId,
          updatedAt: now,
        };

        if (
          nextStatus !== 'done' &&
          updatedTask.reminderAt &&
          !updatedTask.reminderNotificationId
        ) {
          void scheduleReminderForExistingTask(updatedTask);
        }

        return updatedTask;
      })
    );
  }

  async function scheduleReminderForExistingTask(task: Task) {
    const notificationId = await scheduleTaskReminder(task);
    const reminderActivityMessage = getReminderActivityMessage(task, notificationId);

    if (!reminderActivityMessage) {
      return;
    }

    setTasks((currentTasks) =>
      currentTasks.map((currentTask) => {
        if (currentTask.id !== task.id) {
          return currentTask;
        }

        if (notificationId && currentTask.reminderNotificationId) {
          return currentTask;
        }

        const hasExistingMessage = currentTask.activity.some(
          (activity) => activity.message === reminderActivityMessage
        );

        if (!notificationId && hasExistingMessage) {
          return currentTask;
        }

        return {
          ...currentTask,
          reminderNotificationId: notificationId ?? currentTask.reminderNotificationId,
          activity: hasExistingMessage
            ? currentTask.activity
            : [
                ...currentTask.activity,
                {
                  id: createId('activity'),
                  message: reminderActivityMessage,
                  createdAt: new Date().toISOString(),
                },
              ],
          updatedAt: new Date().toISOString(),
        };
      })
    );
  }

  async function syncStoredTaskReminders(storedTasks: Task[]) {
    const syncedTasks = await Promise.all(
      storedTasks.map(async (task) => {
        if (!task.reminderAt || task.reminderNotificationId || task.status === 'done') {
          return task;
        }

        const notificationId = await scheduleTaskReminder(task);
        const reminderActivityMessage = getReminderActivityMessage(task, notificationId);

        if (!reminderActivityMessage) {
          return task;
        }

        const hasExistingMessage = task.activity.some(
          (activity) => activity.message === reminderActivityMessage
        );

        if (!notificationId && hasExistingMessage) {
          return task;
        }

        return {
          ...task,
          reminderNotificationId: notificationId,
          activity: hasExistingMessage
            ? task.activity
            : [
                ...task.activity,
                {
                  id: createId('activity'),
                  message: reminderActivityMessage,
                  createdAt: new Date().toISOString(),
                },
              ],
          updatedAt: new Date().toISOString(),
        };
      })
    );

    return syncedTasks;
  }

  function addComment(taskId: string, author: string, message: string) {
    const trimmedMessage = message.trim();

    if (!trimmedMessage) {
      return;
    }

    setTasks((currentTasks) =>
      currentTasks.map((task) => {
        if (task.id !== taskId) {
          return task;
        }

        const now = new Date().toISOString();

        return {
          ...task,
          comments: [
            ...task.comments,
            {
              id: createId('comment'),
              author: author.trim() || 'Guest',
              message: trimmedMessage,
              createdAt: now,
            },
          ],
          activity: [
            ...task.activity,
            {
              id: createId('activity'),
              message: 'New comment added.',
              createdAt: now,
            },
          ],
          updatedAt: now,
        };
      })
    );
  }

  return (
    <TaskBoardContext.Provider value={{ addComment, addTask, moveTask, tasks }}>
      {children}
    </TaskBoardContext.Provider>
  );
}

function getReminderActivityMessage(task: Task, notificationId?: string) {
  if (!task.reminderAt) {
    return undefined;
  }

  if (notificationId) {
    return 'Reminder notification scheduled.';
  }

  if (task.status === 'done') {
    return 'Reminder saved, but completed tasks do not schedule notifications.';
  }

  const reminderTime = new Date(task.reminderAt).getTime();

  if (Number.isNaN(reminderTime) || reminderTime <= Date.now()) {
    return 'Reminder saved, but the reminder time has already passed.';
  }

  if (!canUseTaskReminders()) {
    return 'Reminder saved, but notifications need iOS or a development build on Android.';
  }

  return 'Reminder was not scheduled. Check notification permissions or reminder time.';
}

export function useTaskBoard() {
  const taskBoard = use(TaskBoardContext);

  if (!taskBoard) {
    throw new Error('useTaskBoard must be used inside TaskBoardProvider.');
  }

  return taskBoard;
}
