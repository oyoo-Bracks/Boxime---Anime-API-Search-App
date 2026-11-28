
import { useCallback, useEffect, useRef, useState } from "react";
import {
  NotificationContext,
  NOTIFICATION_DURATION,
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
  const exitTimers = useRef<Map<number, ReturnType<typeof setTimeout>>>(
    new Map(),
  );

 
  const activateNotifications = useCallback(
    (items: Notification[], now: number) => {
      const visible = items
        .filter((notification) => !notification.isDismissing)
        .slice(0, 3);

      return items.map((notification) => {
        const position = visible.findIndex(
          (item) => item.id === notification.id,
        );

        if (position === -1 || notification.expiresAt !== undefined) {
          return notification;
        }

        const duration = NOTIFICATION_DURATION * (position + 1);

        return {
          ...notification,
          expiresAt: now + duration,
          progressStartedAt: now,
          progressDuration: duration,
          progressDelay: 0,
        };
      });
    },
    [],
  );


  const handleDismiss = useCallback(
    (id: number, resetRemaining: boolean) => {
      if (exitTimers.current.has(id)) return;

      if (resetRemaining) {
        timers.current.forEach(clearTimeout);
        timers.current.clear();
      } else {
        const timer = timers.current.get(id);

        if (timer) clearTimeout(timer);

        timers.current.delete(id);
      }

      const now = Date.now();

      setNotifications((previous) => {
        const remaining = previous.filter(
          (notification) =>
            notification.id !== id && !notification.isDismissing,
        );

        const updatedNotifications = new Map<number, Partial<Notification>>();

        if (resetRemaining) {
          remaining
            .filter((notification) => notification.expiresAt !== undefined)
            .slice(0, 3)
            .forEach((notification, index) => {
              const { progressStartedAt, progressDuration, progressDelay } =
                notification;

              if (
                progressStartedAt === undefined ||
                progressDuration === undefined ||
                progressDelay === undefined
              ) {
                return;
              }

              const elapsed = now - progressStartedAt;

              const animationProgress = Math.min(
                1,
                Math.max(0, (elapsed + progressDelay) / progressDuration),
              );

              const remainingProgress = 1 - animationProgress;
              const newLifetime = NOTIFICATION_DURATION * (index + 1);

              const newDuration =
                remainingProgress > 0
                  ? newLifetime / remainingProgress
                  : newLifetime;

              const newDelay = -animationProgress * newDuration;

              updatedNotifications.set(notification.id, {
                expiresAt: now + newLifetime,
                progressStartedAt: now,
                progressDuration: newDuration,
                progressDelay: newDelay,
              });
            });
        }

        const updated = remaining.map((notification) => {
          const timing = updatedNotifications.get(notification.id);

          return timing ? { ...notification, ...timing } : notification;
        });

        return activateNotifications(updated, now).map((notification) =>
          notification.id === id
            ? { ...notification, isDismissing: true }
            : notification,
        );
      });

      const exitTimer = setTimeout(() => {
        setNotifications((previous) =>
          previous.filter((notification) => notification.id !== id),
        );

        exitTimers.current.delete(id);
      }, 300);

      exitTimers.current.set(id, exitTimer);
    },
    [activateNotifications],
  );

  const dismissNotification = useCallback(
    (id: number) => handleDismiss(id, true),
    [handleDismiss],
  );

  // stacks notifs
  const showNotification = useCallback(
    (message: string, type: NotificationType) => {
      const id = ++nextId.current;
      const now = Date.now();

      setNotifications((previous) => {
        const updated = [...previous, { id, message, type }];

        return activateNotifications(updated, now);
      });
    },
    [activateNotifications],
  );

  useEffect(() => {
    const visible = notifications
      .filter(
        (notification) =>
          !notification.isDismissing && notification.expiresAt !== undefined,
      )
      .slice(0, 3);

    visible.forEach((notification) => {
      if (timers.current.has(notification.id)) return;

      const remainingTime = Math.max(0, notification.expiresAt! - Date.now());

      const timer = setTimeout(() => {
        timers.current.delete(notification.id);
        handleDismiss(notification.id, false);
      }, remainingTime);

      timers.current.set(notification.id, timer);
    });
  }, [notifications, handleDismiss]);

  useEffect(() => {
    const currentTimers = timers.current;
    const currentExitTimers = exitTimers.current;

    return () => {
      currentTimers.forEach(clearTimeout);
      currentExitTimers.forEach(clearTimeout);

      currentTimers.clear();
      currentExitTimers.clear();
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
