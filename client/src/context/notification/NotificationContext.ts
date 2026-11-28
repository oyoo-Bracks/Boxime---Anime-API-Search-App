import { createContext } from "react";

export type NotificationType = "success" | "error" | "info";

export type Notification = {
  id: number;
  message: string;
  type: NotificationType;
    isDismissing?: boolean;
};

type NotificationContextType = {
  notifications: Notification[];
  showNotification: (message: string, type: NotificationType) => void;
  dismissNotification: (id: number) => void;
  isDismissing?: boolean;
};

export const NotificationContext =
  createContext<NotificationContextType | null>(null);
