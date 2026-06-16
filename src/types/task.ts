export type BoardStatus = 'pending' | 'ongoing' | 'done';

export type TaskPriority = 'low' | 'medium' | 'high';

export type ActivityLog = {
  id: string;
  message: string;
  createdAt: string;
};

export type TaskComment = {
  id: string;
  author: string;
  message: string;
  createdAt: string;
};

export type Task = {
  id: string;
  title: string;
  description: string;
  status: BoardStatus;
  assignee: string;
  requiredTime: string;
  deadline: string;
  priority: TaskPriority;
  comments: TaskComment[];
  activity: ActivityLog[];
  reminderAt?: string;
  reminderNotificationId?: string;
  createdAt: string;
  updatedAt: string;
};

export type AddTaskInput = {
  title: string;
  description: string;
  status: BoardStatus;
  assignee: string;
  requiredTime: string;
  deadline: string;
  priority: TaskPriority;
  reminderAt?: string;
};
