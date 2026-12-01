import { createContext, useContext, useEffect, useState } from "react";

const NotificationsContext = createContext(null);

function getNotificationKey() {
  const role = localStorage.getItem("meezak-user-role") || "Guest";
  const email = (localStorage.getItem("meezak-user-email") || "")
    .toLowerCase()
    .trim();
  const id = localStorage.getItem("meezak-user-id");

  return `meezak-notifications-${role}-${encodeURIComponent(
    email || id || "account",
  )}`;
}

function readNotifications() {
  try {
    return JSON.parse(localStorage.getItem(getNotificationKey()) || "[]");
  } catch {
    return [];
  }
}

export function NotificationsProvider({ children }) {
  const [notifications, setNotifications] = useState(readNotifications);

  useEffect(() => {
    function refreshNotifications() {
      setNotifications(readNotifications());
    }

    window.addEventListener(
      "meezak-notifications-updated",
      refreshNotifications,
    );
    window.addEventListener("storage", refreshNotifications);

    return () => {
      window.removeEventListener(
        "meezak-notifications-updated",
        refreshNotifications,
      );
      window.removeEventListener("storage", refreshNotifications);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem(getNotificationKey(), JSON.stringify(notifications));
  }, [notifications]);

  function addNotification(notification) {
    const newNotification = {
      id: `${Date.now()}-${Math.random()}`,
      title: notification.title,
      message: notification.message,
      date: new Date().toISOString(),
      read: false,
      link: notification.link || "",
    };

    setNotifications((previous) => [newNotification, ...previous]);
  }

  function markAsRead(id) {
    setNotifications((previous) =>
      previous.map((item) => (item.id === id ? { ...item, read: true } : item)),
    );
  }

  function markAllAsRead() {
    setNotifications((previous) =>
      previous.map((item) => ({ ...item, read: true })),
    );
  }

  function clearNotifications() {
    setNotifications([]);
  }

  return (
    <NotificationsContext.Provider
      value={{
        notifications,
        addNotification,
        markAsRead,
        markAllAsRead,
        clearNotifications,
      }}
    >
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationsContext);

  if (!context) {
    throw new Error(
      "useNotifications must be used inside NotificationsProvider",
    );
  }

  return context;
}
