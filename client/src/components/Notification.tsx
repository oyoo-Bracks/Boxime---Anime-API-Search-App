import { X, CheckCircle, AlertCircle, Info } from "lucide-react";
import { useNotificationContext } from "../context/notification/useNotificationContext";
import "../styles/notification.css";

export function Notifications() {
  const { notifications, dismissNotification } = useNotificationContext();

  return (
    <div className="notifications-container" aria-live="polite">
      {notifications.map((notification) => {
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
            <Icon className="notification-icon" size={20} />

            <p className="notification-message">{notification.message}</p>

            <button
              type="button"
              className="notification-close"
              onClick={() => dismissNotification(notification.id)}
              aria-label="Dismiss notification"
            >
              <X size={18} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
