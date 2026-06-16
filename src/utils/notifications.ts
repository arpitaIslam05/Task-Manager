import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import type { Task } from '@/types/task';
import type { Notification } from 'expo-notifications';

const reminderChannelId = 'task-reminders';

type NotificationsModule = typeof import('expo-notifications');

let notificationsModule: NotificationsModule | null | undefined;
let didConfigureNotificationHandler = false;

function isAndroidExpoGo() {
  return Platform.OS === 'android' && Constants.appOwnership === 'expo';
}

export function canUseTaskReminders() {
  return Platform.OS !== 'web' && !isAndroidExpoGo();
}

function getNotificationsModule() {
  if (!canUseTaskReminders()) {
    return null;
  }

  if (notificationsModule !== undefined) {
    return notificationsModule;
  }

  try {
    // Avoid importing this unsupported module at startup in Android Expo Go.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    notificationsModule = require('expo-notifications') as NotificationsModule;
  } catch {
    notificationsModule = null;
  }

  if (notificationsModule && !didConfigureNotificationHandler) {
    notificationsModule.setNotificationHandler({
      handleNotification: async () => ({
        shouldPlaySound: false,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });
    didConfigureNotificationHandler = true;
  }

  return notificationsModule;
}

async function ensureNotificationPermissions(Notifications: NotificationsModule) {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(reminderChannelId, {
      name: 'Task reminders',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#F97316',
    });
  }

  const existingPermissions = await Notifications.getPermissionsAsync();

  if (existingPermissions.status === 'granted') {
    return true;
  }

  const requestedPermissions = await Notifications.requestPermissionsAsync();

  return requestedPermissions.status === 'granted';
}

export async function scheduleTaskReminder(task: Task) {
  if (!task.reminderAt || task.status === 'done') {
    return undefined;
  }

  const Notifications = getNotificationsModule();

  if (!Notifications) {
    return undefined;
  }

  const triggerDate = new Date(task.reminderAt);

  if (Number.isNaN(triggerDate.getTime()) || triggerDate.getTime() <= Date.now()) {
    return undefined;
  }

  const hasPermission = await ensureNotificationPermissions(Notifications);

  if (!hasPermission) {
    return undefined;
  }

  return Notifications.scheduleNotificationAsync({
    content: {
      title: `Reminder: ${task.title}`,
      body: `${task.assignee} has a ${task.priority} priority task due ${new Intl.DateTimeFormat(
        'en',
        {
          day: 'numeric',
          month: 'short',
        }
      ).format(new Date(task.deadline))}.`,
      data: {
        taskId: task.id,
        url: `/task/${task.id}`,
      },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: triggerDate,
      channelId: reminderChannelId,
    },
  });
}

export async function cancelTaskReminder(notificationId?: string) {
  if (!notificationId) {
    return false;
  }

  const Notifications = getNotificationsModule();

  if (!Notifications) {
    return false;
  }

  await Notifications.cancelScheduledNotificationAsync(notificationId);
  return true;
}

export async function rescheduleTaskReminder(task: Task, notificationId?: string) {
  await cancelTaskReminder(notificationId);
  return scheduleTaskReminder(task);
}

export function useNotificationNavigation() {
  useEffect(() => {
    if (!canUseTaskReminders()) {
      return;
    }

    let isMounted = true;
    let subscription: { remove: () => void } | undefined;

    async function setupNotificationNavigation() {
      const Notifications = getNotificationsModule();

      if (!Notifications || !isMounted) {
        return;
      }

      function redirect(notification: Notification) {
        const taskId = notification.request.content.data?.taskId;

        if (typeof taskId === 'string') {
          router.push({ pathname: '/task/[id]', params: { id: taskId } });
        }
      }

      const response = Notifications.getLastNotificationResponse();

      if (response?.notification) {
        redirect(response.notification);
      }

      subscription = Notifications.addNotificationResponseReceivedListener(
        (notificationResponse) => {
          redirect(notificationResponse.notification);
        }
      );
    }

    void setupNotificationNavigation();

    return () => {
      isMounted = false;
      subscription?.remove();
    };
  }, []);
}
