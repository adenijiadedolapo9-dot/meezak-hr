import { useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import { useActivity } from "../context/ActivityContext";
import styles from "./ActivityLog.module.css";

function ActivityLog() {
  const { activities } = useActivity();

  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");

  function formatDate(date) {
    return new Date(date).toLocaleString("en-NG", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  const filteredActivities = activities.filter((activity) => {
    const matchesSearch = activity.message
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const message = activity.message.toLowerCase();

    const matchesCategory =
      categoryFilter === "All" ||
      (categoryFilter === "Projects" && message.includes("project")) ||
      (categoryFilter === "Tasks" && message.includes("task")) ||
      (categoryFilter === "Employees" && message.includes("employee"));

    return matchesSearch && matchesCategory;
  });

  return (
    <DashboardLayout>
      <section className={styles.activityPage}>
        <div className={styles.heading}>
          <h1>Activity Log</h1>
          <p>Track recent activities across your workspace.</p>
        </div>

        <div className={styles.activityContainer}>
          <div className={styles.activityHeader}>
            <h2>Recent Activities</h2>
            <span>{filteredActivities.length} activities</span>
          </div>

          <div className={styles.activityFilters}>
            <input
              type="search"
              placeholder="Search activities..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />

            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
            >
              <option value="All">All Activities</option>
              <option value="Projects">Projects</option>
              <option value="Tasks">Tasks</option>
              <option value="Employees">Employees</option>
            </select>
          </div>

          {filteredActivities.length > 0 ? (
            <div className={styles.activityList}>
              {filteredActivities.map((activity) => (
                <div className={styles.activityItem} key={activity.id}>
                  <div className={styles.activityIcon}>✓</div>

                  <div className={styles.activityDetails}>
                    <p>{activity.message}</p>
                    <small>{formatDate(activity.date)}</small>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className={styles.emptyState}>
              <h3>No activities found</h3>
              <p>Try changing your search or category filter.</p>
            </div>
          )}
        </div>
      </section>
    </DashboardLayout>
  );
}

export default ActivityLog;
