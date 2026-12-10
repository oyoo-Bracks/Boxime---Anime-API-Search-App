import { createContext } from "react";

export type NotificationType = "success" | "error" | "info";

export type Notification = {
  id: number;
  message: string;
  type: NotificationType;
  isDismissing?: boolean;

  expiresAt?: number;
  progressStartedAt?: number;
  progressDuration?: number;
  progressDelay?: number;
};

export const NOTIFICATION_DURATION = 2000;

type NotificationContextType = {
  notifications: Notification[];
  showNotification: (message: string, type: NotificationType) => void;
  dismissNotification: (id: number) => void;
  isDismissing?: boolean;
};

export const NotificationContext =
  createContext<NotificationContextType | null>(null);
