import { useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import { useTasks } from "../context/TasksContext";
import { useProjects } from "../context/ProjectsContext";
import { useActivity } from "../context/ActivityContext";
import styles from "./MyTasks.module.css";

function MyTasks() {
  const { tasks, setTasks } = useTasks();
  const { projects } = useProjects();
  const { addActivity } = useActivity();

  const [showForm, setShowForm] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState(null);

  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [projectFilter, setProjectFilter] = useState("All");
  const [dueDateFilter, setDueDateFilter] = useState("All");
  const [sortBy, setSortBy] = useState("default");
  const [searchTerm, setSearchTerm] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    project: projects[0]?.name || "",
    priority: "Medium",
    dueDate: "",
  });

  const today = [
    new Date().getFullYear(),
    String(new Date().getMonth() + 1).padStart(2, "0"),
    String(new Date().getDate()).padStart(2, "0"),
  ].join("-");

  function getDueCategory(task) {
    if (task.status === "Completed") {
      return "Completed";
    }

    if (!task.dueDate) {
      return "No Due Date";
    }

    if (task.dueDate < today) {
      return "Overdue";
    }

    if (task.dueDate === today) {
      return "Due Today";
    }

    return "Upcoming";
  }

  const overdueTasks = tasks.filter(
    (task) => getDueCategory(task) === "Overdue",
  ).length;

  const dueTodayTasks = tasks.filter(
    (task) => getDueCategory(task) === "Due Today",
  ).length;

  const upcomingTasks = tasks.filter(
    (task) => getDueCategory(task) === "Upcoming",
  ).length;

  const searchWords = searchTerm
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const filteredTasks = tasks.filter((task) => {
    const matchesStatus =
      statusFilter === "All" || task.status === statusFilter;

    const matchesPriority =
      priorityFilter === "All" || task.priority === priorityFilter;

    const matchesProject =
      projectFilter === "All" || task.project === projectFilter;

    const matchesDueDate =
      dueDateFilter === "All" || getDueCategory(task) === dueDateFilter;

    const searchableText =
      `${task.title} ${task.project} ${task.priority} ${task.status}`.toLowerCase();

    const matchesSearch = searchWords.every((word) =>
      searchableText.includes(word),
    );

    return (
      matchesStatus &&
      matchesPriority &&
      matchesProject &&
      matchesDueDate &&
      matchesSearch
    );
  });

  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (sortBy === "title") {
      return a.title.localeCompare(b.title);
    }

    if (sortBy === "dueDate") {
      return (a.dueDate || "9999-12-31").localeCompare(
        b.dueDate || "9999-12-31",
      );
    }

    if (sortBy === "priority") {
      const priorityOrder = {
        High: 1,
        Medium: 2,
        Low: 3,
      };

      return priorityOrder[a.priority] - priorityOrder[b.priority];
    }

    return 0;
  });

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  }

  function resetForm() {
    setFormData({
      title: "",
      project: projects[0]?.name || "",
      priority: "Medium",
      dueDate: "",
    });

    setEditingTaskId(null);
    setShowForm(false);
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (editingTaskId !== null) {
      setTasks(
        tasks.map((task) =>
          task.id === editingTaskId ? { ...task, ...formData } : task,
        ),
      );

      addActivity(`Updated task: ${formData.title}`);
    } else {
      const newTask = {
        id: Date.now(),
        ...formData,
        status: "Pending",
      };

      setTasks([...tasks, newTask]);

      addActivity(`Created task: ${newTask.title}`);
    }

    resetForm();
  }

  function handleEdit(task) {
    setFormData({
      title: task.title,
      project: task.project,
      priority: task.priority,
      dueDate: task.dueDate || "",
    });

    setEditingTaskId(task.id);
    setShowForm(true);
  }

  function handleDelete(taskId) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this task?",
    );

    if (confirmDelete) {
      const deletedTask = tasks.find((task) => task.id === taskId);

      setTasks(tasks.filter((task) => task.id !== taskId));

      if (deletedTask) {
        addActivity(`Deleted task: ${deletedTask.title}`);
      }
    }
  }

  function handleStatusChange(taskId, newStatus) {
    const selectedTask = tasks.find((task) => task.id === taskId);

    if (!selectedTask || selectedTask.status === newStatus) {
      return;
    }

    setTasks(
      tasks.map((task) =>
        task.id === taskId ? { ...task, status: newStatus } : task,
      ),
    );

    addActivity(
      `Changed task status: ${selectedTask.title} from ${selectedTask.status} to ${newStatus}`,
    );
  }

  function clearFilters() {
    setStatusFilter("All");
    setPriorityFilter("All");
    setProjectFilter("All");
    setDueDateFilter("All");
    setSortBy("default");
    setSearchTerm("");
  }

  return (
    <DashboardLayout>
      <section className={styles.tasksPage}>
        <div className={styles.heading}>
          <h1>My Tasks</h1>
          <p>Manage and track all your tasks in one place.</p>
        </div>

        <div className={styles.taskSummary}>
          <div>
            <p>Total Tasks</p>
            <h2>{tasks.length}</h2>
          </div>

          <div>
            <p>Pending</p>
            <h2>{tasks.filter((task) => task.status === "Pending").length}</h2>
          </div>

          <div>
            <p>In Progress</p>
            <h2>
              {tasks.filter((task) => task.status === "In Progress").length}
            </h2>
          </div>

          <div>
            <p>Completed</p>
            <h2>
              {tasks.filter((task) => task.status === "Completed").length}
            </h2>
          </div>
        </div>

        <div className={styles.dueSummary}>
          <div>
            <p>Overdue</p>
            <h2>{overdueTasks}</h2>
          </div>

          <div>
            <p>Due Today</p>
            <h2>{dueTodayTasks}</h2>
          </div>

          <div>
            <p>Upcoming</p>
            <h2>{upcomingTasks}</h2>
          </div>
        </div>

        <div className={styles.taskSection}>
          <div className={styles.sectionHeading}>
            <h2>All Tasks</h2>

            <button
              type="button"
              onClick={() => {
                resetForm();
                setShowForm(true);
              }}
            >
              + Create Task
            </button>
          </div>

          <div className={styles.taskSearch}>
            <input
              type="search"
              placeholder="Search tasks by title, project, priority or status..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <div className={styles.filters}>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>

            <select
              value={priorityFilter}
              onChange={(event) => setPriorityFilter(event.target.value)}
            >
              <option value="All">All Priorities</option>
              <option value="Low">Low Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="High">High Priority</option>
            </select>

            <select
              value={projectFilter}
              onChange={(event) => setProjectFilter(event.target.value)}
            >
              <option value="All">All Projects</option>

              {projects.map((project) => (
                <option key={project.id} value={project.name}>
                  {project.name}
                </option>
              ))}
            </select>

            <select
              value={dueDateFilter}
              onChange={(event) => setDueDateFilter(event.target.value)}
            >
              <option value="All">All Due Dates</option>
              <option value="Overdue">Overdue</option>
              <option value="Due Today">Due Today</option>
              <option value="Upcoming">Upcoming</option>
              <option value="No Due Date">No Due Date</option>
              <option value="Completed">Completed Tasks</option>
            </select>

            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
            >
              <option value="default">Default Order</option>
              <option value="title">Sort by Title</option>
              <option value="dueDate">Sort by Due Date</option>
              <option value="priority">Sort by Priority</option>
            </select>

            <button type="button" onClick={clearFilters}>
              Clear Filters
            </button>
          </div>

          {showForm && (
            <form onSubmit={handleSubmit} className={styles.taskForm}>
              <h3>
                {editingTaskId !== null ? "Edit Task" : "Create New Task"}
              </h3>

              <label htmlFor="title">Task Title</label>
              <input
                id="title"
                type="text"
                name="title"
                placeholder="Enter task title"
                value={formData.title}
                onChange={handleChange}
                required
              />

              <label htmlFor="project">Select Project</label>
              <select
                id="project"
                name="project"
                value={formData.project}
                onChange={handleChange}
                required
              >
                {projects.map((project) => (
                  <option key={project.id} value={project.name}>
                    {project.name}
                  </option>
                ))}
              </select>

              <label htmlFor="priority">Task Priority</label>
              <select
                id="priority"
                name="priority"
                value={formData.priority}
                onChange={handleChange}
              >
                <option value="Low">Low Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="High">High Priority</option>
              </select>

              <label htmlFor="dueDate">Due Date</label>
              <input
                id="dueDate"
                type="date"
                name="dueDate"
                value={formData.dueDate}
                onChange={handleChange}
                required
              />

              <button type="submit">
                {editingTaskId !== null ? "Update Task" : "Save Task"}
              </button>

              <button type="button" onClick={resetForm}>
                Cancel
              </button>
            </form>
          )}

          <div className={styles.taskList}>
            {sortedTasks.map((task) => {
              const dueCategory = getDueCategory(task);

              return (
                <div className={styles.taskCard} key={task.id}>
                  <div>
                    <h3>{task.title}</h3>
                    <p>{task.project}</p>
                  </div>

                  <span className={styles.priority}>{task.priority}</span>

                  <select
                    value={task.status}
                    onChange={(event) =>
                      handleStatusChange(task.id, event.target.value)
                    }
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>

                  <div className={styles.dueInfo}>
                    <p>Due: {task.dueDate || "Not set"}</p>

                    <span
                      className={`${styles.dueBadge} ${
                        dueCategory === "Overdue"
                          ? styles.overdue
                          : dueCategory === "Due Today"
                            ? styles.dueToday
                            : dueCategory === "Upcoming"
                              ? styles.upcoming
                              : styles.completedDue
                      }`}
                    >
                      {dueCategory}
                    </span>
                  </div>

                  <div>
                    <button type="button" onClick={() => handleEdit(task)}>
                      Edit
                    </button>

                    <button
                      type="button"
                      className={styles.deleteButton}
                      onClick={() => handleDelete(task.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}

            {sortedTasks.length === 0 && (
              <p>No tasks match your search or selected filters.</p>
            )}
          </div>
        </div>
      </section>
    </DashboardLayout>
  );
}

export default MyTasks;
