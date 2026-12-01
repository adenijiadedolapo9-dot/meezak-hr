import { useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import { useTasks } from "../context/TasksContext";
import { useProjects } from "../context/ProjectsContext";
import { useActivity } from "../context/ActivityContext";
import TaskPerformanceChart from "../components/TaskPerformanceChart";
import styles from "./Dashboard.module.css";

function Dashboard() {
  const { tasks, setTasks } = useTasks();
  const { projects, setProjects } = useProjects();
  const { addActivity } = useActivity();

  const [showForm, setShowForm] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState(null);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });

  function getProjectStats(projectName) {
    const projectTasks = tasks.filter((task) => task.project === projectName);
    const totalTasks = projectTasks.length;

    const completedTasks = projectTasks.filter(
      (task) => task.status === "Completed",
    ).length;

    const progress =
      totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

    const status =
      totalTasks > 0 && completedTasks === totalTasks
        ? "Completed"
        : "In Progress";

    return { totalTasks, completedTasks, progress, status };
  }

  const completedTasks = tasks.filter(
    (task) => task.status === "Completed",
  ).length;

  const pendingTasks = tasks.filter((task) => task.status === "Pending").length;

  const inProgressTasks = tasks.filter(
    (task) => task.status === "In Progress",
  ).length;

  const totalTasks = tasks.length;

  const overallProgress =
    totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  const highPriorityTasks = tasks.filter(
    (task) => task.priority === "High",
  ).length;

  const mediumPriorityTasks = tasks.filter(
    (task) => task.priority === "Medium",
  ).length;

  const lowPriorityTasks = tasks.filter(
    (task) => task.priority === "Low",
  ).length;

  const today = [
    new Date().getFullYear(),
    String(new Date().getMonth() + 1).padStart(2, "0"),
    String(new Date().getDate()).padStart(2, "0"),
  ].join("-");

  const overdueTasks = tasks.filter((task) => {
    if (task.status === "Completed" || !task.dueDate) {
      return false;
    }

    return task.dueDate < today;
  }).length;

  const upcomingDeadlines = tasks
    .filter(
      (task) =>
        task.status !== "Completed" && task.dueDate && task.dueDate >= today,
    )
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 5);

  function formatDueDate(date) {
    return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  const filteredProjects = projects.filter((project) =>
    project.name.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData({
      ...formData,
      [name]: value,
    });

    setError("");
  }

  function handleEdit(project) {
    setEditingProjectId(project.id);

    setFormData({
      name: project.name,
      description: project.description,
    });

    setError("");
    setShowForm(true);
  }

  function handleSubmit(event) {
    event.preventDefault();

    const trimmedName = formData.name.trim();
    const trimmedDescription = formData.description.trim();

    if (!trimmedName || !trimmedDescription) {
      setError("Please fill in all fields.");
      return;
    }

    const duplicateProject = projects.find(
      (project) =>
        project.name.toLowerCase() === trimmedName.toLowerCase() &&
        project.id !== editingProjectId,
    );

    if (duplicateProject) {
      setError("A project with this name already exists.");
      return;
    }

    if (editingProjectId !== null) {
      const oldProject = projects.find(
        (project) => project.id === editingProjectId,
      );

      setProjects(
        projects.map((project) =>
          project.id === editingProjectId
            ? {
                ...project,
                name: trimmedName,
                description: trimmedDescription,
              }
            : project,
        ),
      );

      if (oldProject.name !== trimmedName) {
        setTasks(
          tasks.map((task) =>
            task.project === oldProject.name
              ? { ...task, project: trimmedName }
              : task,
          ),
        );
      }

      addActivity(`Updated project: ${trimmedName}`);
    } else {
      const newProject = {
        id: Date.now(),
        name: trimmedName,
        description: trimmedDescription,
      };

      setProjects([...projects, newProject]);

      addActivity(`Created project: ${trimmedName}`);
    }

    handleCancel();
  }

  function handleDelete(projectId) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this project and all its tasks?",
    );

    if (confirmDelete) {
      const projectToDelete = projects.find(
        (project) => project.id === projectId,
      );

      setProjects(projects.filter((project) => project.id !== projectId));

      setTasks(tasks.filter((task) => task.project !== projectToDelete.name));

      addActivity(`Deleted project: ${projectToDelete.name}`);
    }
  }

  function handleCancel() {
    setShowForm(false);
    setEditingProjectId(null);
    setError("");

    setFormData({
      name: "",
      description: "",
    });
  }

  return (
    <DashboardLayout>
      <section className={styles.dashboard}>
        <div className={styles.heading}>
          <h1>Welcome back, Admin!</h1>
          <p>Here's what's happening with your workspace today.</p>
        </div>

        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <p>Total Projects</p>
            <h2>{projects.length}</h2>
          </div>

          <div className={styles.statCard}>
            <p>Completed Tasks</p>
            <h2>{completedTasks}</h2>
          </div>

          <div className={styles.statCard}>
            <p>Pending Tasks</p>
            <h2>{pendingTasks}</h2>
          </div>

          <div className={styles.statCard}>
            <p>Overdue Tasks</p>
            <h2>{overdueTasks}</h2>
          </div>

          <div className={styles.statCard}>
            <p>Team Members</p>
            <h2>6</h2>
          </div>

          <div className={styles.statCard}>
            <p>Overall Task Progress</p>
            <h2>{overallProgress}%</h2>

            <div className={styles.progressBar}>
              <div
                className={styles.progressFill}
                style={{ width: `${overallProgress}%` }}
              />
            </div>

            <small>
              {completedTasks} of {totalTasks} tasks completed
            </small>
          </div>

          <div className={styles.statCard}>
            <p>High Priority Tasks</p>
            <h2>{highPriorityTasks}</h2>
          </div>

          <div className={styles.statCard}>
            <p>Medium Priority Tasks</p>
            <h2>{mediumPriorityTasks}</h2>
          </div>

          <div className={styles.statCard}>
            <p>Low Priority Tasks</p>
            <h2>{lowPriorityTasks}</h2>
          </div>
        </div>

        <div className={styles.projectsSection}>
          <div className={styles.sectionHeading}>
            <h2>Task Status Summary</h2>
          </div>

          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <p>Total Tasks</p>
              <h2>{totalTasks}</h2>
              <small>All assigned tasks</small>
            </div>

            <div className={styles.statCard}>
              <p>Pending Tasks</p>
              <h2>{pendingTasks}</h2>
              <small>Waiting to start</small>
            </div>

            <div className={styles.statCard}>
              <p>In Progress</p>
              <h2>{inProgressTasks}</h2>
              <small>Currently active</small>
            </div>

            <div className={styles.statCard}>
              <p>Completed Tasks</p>
              <h2>{completedTasks}</h2>
              <small>Successfully completed</small>
            </div>
          </div>
        </div>

        <div className={styles.projectsSection}>
          <div className={styles.sectionHeading}>
            <h2>Task Performance Overview</h2>
          </div>

          <TaskPerformanceChart tasks={tasks} />
        </div>

        <div className={styles.projectsSection}>
          <div className={styles.sectionHeading}>
            <h2>Recent Projects</h2>

            <button
              type="button"
              onClick={() => {
                if (showForm) {
                  handleCancel();
                } else {
                  setEditingProjectId(null);
                  setFormData({ name: "", description: "" });
                  setError("");
                  setShowForm(true);
                }
              }}
            >
              {showForm ? "Close Form" : "+ Create Project"}
            </button>
          </div>

          <input
            type="text"
            placeholder="Search projects..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />

          {showForm && (
            <form onSubmit={handleSubmit} className={styles.projectForm}>
              <input
                type="text"
                name="name"
                placeholder="Project name"
                value={formData.name}
                onChange={handleChange}
                required
              />

              <input
                type="text"
                name="description"
                placeholder="Project description"
                value={formData.description}
                onChange={handleChange}
                required
              />

              {error && <p style={{ color: "red" }}>{error}</p>}

              <button type="submit">
                {editingProjectId !== null ? "Update Project" : "Save Project"}
              </button>

              <button type="button" onClick={handleCancel}>
                Cancel
              </button>
            </form>
          )}

          <div className={styles.projectsGrid}>
            {filteredProjects.map((project) => {
              const projectStats = getProjectStats(project.name);

              return (
                <div className={styles.projectCard} key={project.id}>
                  <div className={styles.projectTop}>
                    <h3>{project.name}</h3>
                    <span>{projectStats.status}</span>
                  </div>

                  <p className={styles.description}>{project.description}</p>

                  <div className={styles.progressInfo}>
                    <span>Progress</span>
                    <strong>{projectStats.progress}%</strong>
                  </div>

                  <div className={styles.progressBar}>
                    <div
                      className={styles.progressFill}
                      style={{ width: `${projectStats.progress}%` }}
                    />
                  </div>

                  <p className={styles.taskCount}>
                    {projectStats.totalTasks} tasks
                  </p>

                  <div className={styles.projectActions}>
                    <button type="button" onClick={() => handleEdit(project)}>
                      Edit Project
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(project.id)}
                    >
                      Delete Project
                    </button>
                  </div>
                </div>
              );
            })}

            {filteredProjects.length === 0 && <p>No projects found.</p>}
          </div>
        </div>

        <div className={styles.deadlinesSection}>
          <div className={styles.sectionHeading}>
            <h2>Upcoming Deadlines</h2>
            <span>{upcomingDeadlines.length} tasks</span>
          </div>

          <div className={styles.deadlineList}>
            {upcomingDeadlines.length > 0 ? (
              upcomingDeadlines.map((task) => (
                <div className={styles.deadlineCard} key={task.id}>
                  <div className={styles.deadlineInfo}>
                    <h3>{task.title}</h3>
                    <p>{task.project}</p>
                  </div>

                  <div className={styles.deadlineMeta}>
                    <span>{formatDueDate(task.dueDate)}</span>

                    <span className={styles.priorityBadge}>
                      {task.priority} Priority
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p>No upcoming deadlines. You're all caught up!</p>
            )}
          </div>
        </div>
      </section>
    </DashboardLayout>
  );
}

export default Dashboard;
