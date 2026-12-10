
import { useLayoutEffect, useRef } from "react";
import { X, CheckCircle, AlertCircle, Info } from "lucide-react";
import { useNotificationContext } from "../context/notification/useNotificationContext";
import "../styles/notification.css";

export function Notifications() {
  const { notifications, dismissNotification } = useNotificationContext();
  const containerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const container = containerRef.current;

    if (!container) return;

    if (notifications.length > 0) {
      if (container.matches(":popover-open")) {
        container.hidePopover();
      }

      container.showPopover();
    } else if (container.matches(":popover-open")) {
      container.hidePopover();
    }
  }, [notifications]);

  return (
    <div
      ref={containerRef}
      popover="manual"
      className="notifications-container"
      aria-live="polite"
    >
      {notifications.slice(0, 3).map((notification) => {
        const Icon =
          notification.type === "success"
            ? CheckCircle
            : notification.type === "error"
              ? AlertCircle
              : Info;

        return (
          <div
            key={notification.id}
            className={`notification notification-${notification.type} ${
              notification.isDismissing ? "notification-exit" : ""
            }`}
            role={notification.type === "error" ? "alert" : "status"}
          >
            <div className="notification-elements">
              <Icon className="notification-icon" strokeWidth={3} size={20} />

              <p className="notification-message">{notification.message}</p>

              <button
                type="button"
                className="notification-close"
                onClick={() => dismissNotification(notification.id)}
                aria-label="Dismiss notification"
              >
                <X size={18} strokeWidth={4} />
              </button>
            </div>

            {notification.progressDuration !== undefined &&
              notification.progressDelay !== undefined && (
                <div className="notification-progress">
                  <div
                    key={notification.progressStartedAt}
                    className="notification-progress-bar"
                    style={{
                      animationDuration: `${notification.progressDuration}ms`,
                      animationDelay: `${notification.progressDelay}ms`,
                    }}
                  />
                </div>
              )}
          </div>
        );
      })}
    </div>
  );
}
