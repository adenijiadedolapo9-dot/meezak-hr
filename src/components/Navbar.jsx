import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTasks } from "../context/TasksContext";
import { useProjects } from "../context/ProjectsContext";
import { useNotifications } from "../context/NotificationsContext";
import styles from "./Navbar.module.css";

function getProfileData() {
  const userRole = localStorage.getItem("meezak-user-role") || "Employee";
  const userEmail = (localStorage.getItem("meezak-user-email") || "")
    .toLowerCase()
    .trim();
  const userId = localStorage.getItem("meezak-user-id");

  let employees = [];

  try {
    employees = JSON.parse(localStorage.getItem("meezak-employees") || "[]");
  } catch {
    employees = [];
  }

  const employee =
    userRole === "Employee"
      ? employees.find(
          (item) =>
            item.email?.toLowerCase() === userEmail ||
            (userId && String(item.id) === String(userId)),
        )
      : null;

  const profileKey = `meezak-profile-${userRole}-${encodeURIComponent(
    userEmail || userId || "account",
  )}`;

  let savedProfile = {};

  try {
    savedProfile = JSON.parse(localStorage.getItem(profileKey) || "{}");
  } catch {
    savedProfile = {};
  }

  const userName =
    employee?.name ||
    savedProfile.name ||
    (userRole === "HR Administrator" ? "HR Administrator" : userEmail);

  return {
    userName,
    profilePicture:
      employee?.profilePicture || savedProfile.profilePicture || "",
  };
}

function formatNotificationDate(date) {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  return parsedDate.toLocaleString([], {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function Navbar() {
  const navigate = useNavigate();

  const { tasks } = useTasks();
  const { projects } = useProjects();

  const { notifications, markAsRead, markAllAsRead, clearNotifications } =
    useNotifications();

  const [searchTerm, setSearchTerm] = useState("");
  const [profileData, setProfileData] = useState(getProfileData);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    function updateProfile() {
      setProfileData(getProfileData());
    }

    window.addEventListener("meezak-profile-updated", updateProfile);
    window.addEventListener("storage", updateProfile);

    return () => {
      window.removeEventListener("meezak-profile-updated", updateProfile);
      window.removeEventListener("storage", updateProfile);
    };
  }, []);

  const { userName, profilePicture } = profileData;

  const unreadCount = notifications.filter(
    (notification) => !notification.read,
  ).length;

  const initials = userName
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const searchWords = searchTerm
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const searchResults = searchWords.length
    ? [
        ...projects
          .filter((project) => {
            const searchableText =
              `${project.name} ${project.description || ""}`.toLowerCase();

            return searchWords.every((word) => searchableText.includes(word));
          })
          .map((project) => ({
            ...project,
            type: "Project",
          })),

        ...tasks
          .filter((task) => {
            const searchableText =
              `${task.title} ${task.project || ""} ${task.priority} ${task.status}`.toLowerCase();

            return searchWords.every((word) => searchableText.includes(word));
          })
          .map((task) => ({
            ...task,
            type: "Task",
          })),
      ]
    : [];

  function handleNotificationClick(notification) {
    markAsRead(notification.id);
    setShowNotifications(false);

    if (notification.link) {
      navigate(notification.link);
    }
  }

  return (
    <header className={styles.navbar}>
      <div className={styles.search}>
        <input
          type="search"
          placeholder="Search anything..."
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
        />

        {searchTerm.trim() && (
          <div className={styles.searchResults}>
            {searchResults.length > 0 ? (
              searchResults.map((result) => (
                <Link
                  key={`${result.type}-${result.id}`}
                  to={result.type === "Project" ? "/" : `/tasks/${result.id}`}
                  className={styles.searchResult}
                  onClick={() => setSearchTerm("")}
                >
                  <div className={styles.resultDetails}>
                    <strong>{result.name || result.title}</strong>

                    {result.type === "Task" && (
                      <small>
                        {result.priority} Priority · {result.status}
                      </small>
                    )}
                  </div>

                  <span>{result.type}</span>
                </Link>
              ))
            ) : (
              <p>No results found.</p>
            )}
          </div>
        )}
      </div>

      <div className={styles.actions}>
        <div className={styles.notificationWrapper}>
          <button
            type="button"
            className={styles.notification}
            aria-label="Notifications"
            aria-expanded={showNotifications}
            onClick={() => setShowNotifications((previous) => !previous)}
          >
            🔔
            {unreadCount > 0 && (
              <span className={styles.notificationBadge}>
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className={styles.notificationPanel}>
              <div className={styles.notificationHeader}>
                <div>
                  <h3>Notifications</h3>
                  <p>
                    {unreadCount === 0
                      ? "You're all caught up"
                      : `${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}`}
                  </p>
                </div>

                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllAsRead}
                    className={styles.markAllButton}
                  >
                    Mark all as read
                  </button>
                )}
              </div>

              <div className={styles.notificationList}>
                {notifications.length > 0 ? (
                  notifications.map((notification) => (
                    <button
                      type="button"
                      key={notification.id}
                      className={`${styles.notificationItem} ${
                        !notification.read ? styles.unreadNotification : ""
                      }`}
                      onClick={() => handleNotificationClick(notification)}
                    >
                      <span className={styles.notificationDot}>
                        {!notification.read ? "●" : ""}
                      </span>

                      <span className={styles.notificationContent}>
                        <strong>{notification.title}</strong>
                        <span>{notification.message}</span>
                        <small>
                          {formatNotificationDate(notification.date)}
                        </small>
                      </span>
                    </button>
                  ))
                ) : (
                  <div className={styles.emptyNotifications}>
                    <span>🔔</span>
                    <strong>No notifications yet</strong>
                    <p>Updates and important messages will appear here.</p>
                  </div>
                )}
              </div>

              {notifications.length > 0 && (
                <div className={styles.notificationFooter}>
                  <button type="button" onClick={() => clearNotifications()}>
                    Clear all notifications
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <Link to="/profile" className={styles.profile}>
          {profilePicture ? (
            <img
              src={profilePicture}
              alt={userName}
              className={styles.avatarImage}
            />
          ) : (
            <div className={styles.avatar}>{initials || "U"}</div>
          )}

          <div>
            <h4>{userName}</h4>
            <p>My Profile</p>
          </div>
        </Link>
      </div>
    </header>
  );
}

export default Navbar;
