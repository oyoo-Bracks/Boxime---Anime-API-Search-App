import { useCallback, useEffect, useRef, useState } from "react";
import {
  NotificationContext,
  type Notification,
  type NotificationType,
} from "./NotificationContext";

type NotificationProviderProps = {
  children: React.ReactNode;
};

export function NotificationProvider({ children }: NotificationProviderProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const nextId = useRef(0);
  const timers = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());

  const dismissNotification = useCallback((id: number) => {
    setNotifications((previous) =>
      previous.map((notification) =>
        notification.id === id
          ? { ...notification, isDismissing: true }
          : notification,
      ),
    );

    const timer = timers.current.get(id);

    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }

    setTimeout(() => {
      setNotifications((previous) =>
        previous.filter((notification) => notification.id !== id),
      );
    }, 300);
  }, []);

  const showNotification = useCallback(
    (message: string, type: NotificationType) => {
      const id = ++nextId.current;

      setNotifications((previous) => [...previous, { id, message, type }]);

      const timer = setTimeout(() => {
        dismissNotification(id);
      }, 4000);

      timers.current.set(id, timer);
    },
    [dismissNotification],
  );

  useEffect(() => {
    const currentTimers = timers.current;

    return () => {
      currentTimers.forEach((timer) => clearTimeout(timer));
      currentTimers.clear();
    };
  }, []);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        showNotification,
        dismissNotification,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}
