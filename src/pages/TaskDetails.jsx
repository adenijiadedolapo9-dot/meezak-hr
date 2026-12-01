import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";
import { useTasks } from "../context/TasksContext";
import { useProjects } from "../context/ProjectsContext";
import styles from "./TaskDetails.module.css";

function TaskDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { tasks, setTasks } = useTasks();
  const { projects } = useProjects();

  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    project: "",
    priority: "",
    status: "",
    dueDate: "",
  });

  const [error, setError] = useState("");

  const task = tasks.find((item) => String(item.id) === id);

  function handleEdit() {
    setFormData({
      title: task.title,
      project: task.project,
      priority: task.priority,
      status: task.status,
      dueDate: task.dueDate || "",
    });

    setError("");
    setIsEditing(true);
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData({
      ...formData,
      [name]: value,
    });

    setError("");
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (
      !formData.title.trim() ||
      !formData.project ||
      !formData.priority ||
      !formData.status
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    setTasks(
      tasks.map((item) =>
        item.id === task.id
          ? {
              ...item,
              title: formData.title.trim(),
              project: formData.project,
              priority: formData.priority,
              status: formData.status,
              dueDate: formData.dueDate,
            }
          : item,
      ),
    );

    setIsEditing(false);
    setError("");
  }

  function handleCancel() {
    setIsEditing(false);
    setError("");
  }

  function handleDelete() {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this task?",
    );

    if (confirmDelete) {
      setTasks(tasks.filter((item) => item.id !== task.id));
      navigate("/tasks");
    }
  }

  if (!task) {
    return (
      <DashboardLayout>
        <section className={styles.details}>
          <h1>Task not found</h1>
          <Link to="/tasks">Back to My Tasks</Link>
        </section>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <section className={styles.details}>
        <Link to="/tasks" className={styles.backLink}>
          ← Back to My Tasks
        </Link>

        <div className={styles.heading}>
          <div>
            <h1>{task.title}</h1>
            <p>View the details of this task.</p>
          </div>

          {!isEditing && (
            <div className={styles.formActions}>
              <button type="button" onClick={handleEdit}>
                Edit Task
              </button>

              <button type="button" onClick={handleDelete}>
                Delete Task
              </button>
            </div>
          )}
        </div>

        {isEditing ? (
          <form className={styles.detailsCard} onSubmit={handleSubmit}>
            <div className={styles.detailItem}>
              <label>Task Title</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className={styles.detailItem}>
              <label>Project</label>
              <select
                name="project"
                value={formData.project}
                onChange={handleChange}
                required
              >
                <option value="">Select project</option>

                {projects.map((project) => (
                  <option key={project.id} value={project.name}>
                    {project.name}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.detailItem}>
              <label>Priority</label>
              <select
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                required
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            <div className={styles.detailItem}>
              <label>Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                required
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            <div className={styles.detailItem}>
              <label>Due Date</label>
              <input
                type="date"
                name="dueDate"
                value={formData.dueDate}
                onChange={handleChange}
              />
            </div>

            {error && <p style={{ color: "red" }}>{error}</p>}

            <div className={styles.formActions}>
              <button type="submit">Save Changes</button>

              <button type="button" onClick={handleCancel}>
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className={styles.detailsCard}>
            <div className={styles.detailItem}>
              <span>Task Title</span>
              <strong>{task.title}</strong>
            </div>

            <div className={styles.detailItem}>
              <span>Project</span>
              <strong>{task.project}</strong>
            </div>

            <div className={styles.detailItem}>
              <span>Priority</span>
              <strong>{task.priority}</strong>
            </div>

            <div className={styles.detailItem}>
              <span>Status</span>
              <strong>{task.status}</strong>
            </div>

            <div className={styles.detailItem}>
              <span>Due Date</span>
              <strong>{task.dueDate || "No due date"}</strong>
            </div>
          </div>
        )}
      </section>
    </DashboardLayout>
  );
}

export default TaskDetails;
