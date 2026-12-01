import { useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import { usePublicHolidays } from "../context/PublicHolidaysContext";
import styles from "./PublicHolidays.module.css";

function PublicHolidays() {
  const { publicHolidays, setPublicHolidays } = usePublicHolidays();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    date: "",
  });

  const safeHolidays = Array.isArray(publicHolidays) ? publicHolidays : [];

  const sortedHolidays = [...safeHolidays].sort((a, b) =>
    a.date.localeCompare(b.date),
  );

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  }

  function resetForm() {
    setFormData({ name: "", date: "" });
    setEditingId(null);
    setShowForm(false);
    setError("");
  }

  function handleSubmit(event) {
    event.preventDefault();

    const name = formData.name.trim();

    if (!name || !formData.date) {
      setError("Please enter the holiday name and date.");
      return;
    }

    const duplicate = safeHolidays.some(
      (holiday) => holiday.date === formData.date && holiday.id !== editingId,
    );

    if (duplicate) {
      setError("A holiday already exists on this date.");
      return;
    }

    if (editingId !== null) {
      setPublicHolidays((previous) =>
        previous.map((holiday) =>
          holiday.id === editingId
            ? { ...holiday, name, date: formData.date }
            : holiday,
        ),
      );
    } else {
      setPublicHolidays((previous) => [
        ...(Array.isArray(previous) ? previous : []),
        {
          id: Date.now(),
          name,
          date: formData.date,
        },
      ]);
    }

    resetForm();
  }

  function handleEdit(holiday) {
    setFormData({
      name: holiday.name,
      date: holiday.date,
    });

    setEditingId(holiday.id);
    setShowForm(true);
    setError("");
  }

  function handleDelete(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this public holiday?",
    );

    if (!confirmed) return;

    setPublicHolidays((previous) =>
      previous.filter((holiday) => holiday.id !== id),
    );
  }

  function formatDate(date) {
    return new Date(`${date}T00:00:00`).toLocaleDateString("en-NG", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  return (
    <DashboardLayout>
      <section className={styles.page}>
        <div className={styles.heading}>
          <div>
            <h1>Public Holidays</h1>
            <p>Manage company-wide public holidays.</p>
          </div>

          <button
            className={styles.addButton}
            onClick={() => {
              if (showForm) {
                resetForm();
              } else {
                setShowForm(true);
              }
            }}
          >
            {showForm ? "Close Form" : "+ Add Holiday"}
          </button>
        </div>

        {showForm && (
          <form className={styles.form} onSubmit={handleSubmit}>
            <h2>{editingId !== null ? "Edit Holiday" : "Add New Holiday"}</h2>

            <div className={styles.formGrid}>
              <div className={styles.field}>
                <label>Holiday Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Independence Day"
                  required
                />
              </div>

              <div className={styles.field}>
                <label>Holiday Date</label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {error && <p className={styles.error}>{error}</p>}

            <div className={styles.formActions}>
              <button type="submit" className={styles.saveButton}>
                {editingId !== null ? "Save Changes" : "Add Holiday"}
              </button>

              <button
                type="button"
                className={styles.cancelButton}
                onClick={resetForm}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className={styles.tableCard}>
          <div className={styles.tableHeading}>
            <div>
              <h2>Company Holidays</h2>
              <p>{safeHolidays.length} holidays configured</p>
            </div>
          </div>

          {sortedHolidays.length === 0 ? (
            <div className={styles.emptyState}>
              <h3>No public holidays yet</h3>
              <p>Add a holiday to get started.</p>
            </div>
          ) : (
            <div className={styles.tableWrapper}>
              <table>
                <thead>
                  <tr>
                    <th>Holiday Name</th>
                    <th>Date</th>
                    <th>Day</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {sortedHolidays.map((holiday) => (
                    <tr key={holiday.id}>
                      <td>{holiday.name}</td>
                      <td>{formatDate(holiday.date)}</td>
                      <td>
                        {new Date(
                          `${holiday.date}T00:00:00`,
                        ).toLocaleDateString("en-NG", { weekday: "long" })}
                      </td>
                      <td>
                        <div className={styles.actions}>
                          <button
                            className={styles.editButton}
                            onClick={() => handleEdit(holiday)}
                          >
                            Edit
                          </button>

                          <button
                            className={styles.deleteButton}
                            onClick={() => handleDelete(holiday.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </DashboardLayout>
  );
}

export default PublicHolidays;
