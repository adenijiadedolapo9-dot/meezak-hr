import { useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import { useDepartments } from "../context/DepartmentsContext";
import { useEmployees } from "../context/EmployeesContext";
import styles from "./Departments.module.css";

function Departments() {
  const { departments, setDepartments } = useDepartments();
  const { employees, setEmployees } = useEmployees();

  const [showForm, setShowForm] = useState(false);
  const [editingDepartmentId, setEditingDepartmentId] = useState(null);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });

  const totalDepartments = departments.length;
  const totalEmployees = employees.length;

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  }

  function handleCancel() {
    setShowForm(false);
    setEditingDepartmentId(null);
    setError("");

    setFormData({
      name: "",
      description: "",
    });
  }

  function handleEdit(department) {
    setEditingDepartmentId(department.id);

    setFormData({
      name: department.name,
      description: department.description || "",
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

    const departmentExists = departments.some(
      (department) =>
        department.name.toLowerCase() === trimmedName.toLowerCase() &&
        department.id !== editingDepartmentId,
    );

    if (departmentExists) {
      setError("This department already exists.");
      return;
    }

    if (editingDepartmentId !== null) {
      const oldDepartment = departments.find(
        (department) => department.id === editingDepartmentId,
      );

      setDepartments((previousDepartments) =>
        previousDepartments.map((department) =>
          department.id === editingDepartmentId
            ? {
                ...department,
                name: trimmedName,
                description: trimmedDescription,
              }
            : department,
        ),
      );

      // Update employees when their department is renamed.
      if (oldDepartment && oldDepartment.name !== trimmedName) {
        setEmployees((previousEmployees) =>
          previousEmployees.map((employee) =>
            employee.department === oldDepartment.name
              ? {
                  ...employee,
                  department: trimmedName,
                }
              : employee,
          ),
        );
      }
    } else {
      const newDepartment = {
        id: Date.now(),
        name: trimmedName,
        description: trimmedDescription,
      };

      setDepartments((previousDepartments) => [
        ...previousDepartments,
        newDepartment,
      ]);
    }

    handleCancel();
  }

  function handleDelete(department) {
    const assignedEmployees = employees.filter(
      (employee) => employee.department === department.name,
    );

    if (assignedEmployees.length > 0) {
      alert(
        `You cannot delete ${department.name} because ${assignedEmployees.length} employee(s) are assigned to it.`,
      );
      return;
    }

    const confirmDelete = window.confirm(
      `Are you sure you want to delete ${department.name}?`,
    );

    if (!confirmDelete) return;

    setDepartments((previousDepartments) =>
      previousDepartments.filter((item) => item.id !== department.id),
    );
  }

  return (
    <DashboardLayout>
      <section className={styles.departments}>
        <div className={styles.heading}>
          <div>
            <h1>Departments</h1>
            <p>Organize and manage your company's departments.</p>
          </div>

          <button
            type="button"
            className={styles.addButton}
            onClick={() => {
              setEditingDepartmentId(null);
              setFormData({ name: "", description: "" });
              setError("");
              setShowForm(true);
            }}
          >
            + Add Department
          </button>
        </div>

        <div className={styles.stats}>
          <div className={styles.statCard}>
            <p>Total Departments</p>
            <h2>{totalDepartments}</h2>
          </div>

          <div className={styles.statCard}>
            <p>Total Employees</p>
            <h2>{totalEmployees}</h2>
          </div>
        </div>

        {showForm && (
          <div className={styles.formCard}>
            <h2>
              {editingDepartmentId !== null
                ? "Edit Department"
                : "Add New Department"}
            </h2>

            <form onSubmit={handleSubmit}>
              <div className={styles.formGroup}>
                <label htmlFor="departmentName">Department Name</label>

                <input
                  id="departmentName"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Engineering"
                />
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="departmentDescription">Description</label>

                <textarea
                  id="departmentDescription"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe this department"
                  rows="3"
                />
              </div>

              {error && <p className={styles.error}>{error}</p>}

              <div className={styles.formActions}>
                <button
                  type="button"
                  className={styles.cancelButton}
                  onClick={handleCancel}
                >
                  Cancel
                </button>

                <button type="submit" className={styles.saveButton}>
                  {editingDepartmentId !== null
                    ? "Save Changes"
                    : "Add Department"}
                </button>
              </div>
            </form>
          </div>
        )}

        <div className={styles.sectionHeading}>
          <h2>All Departments</h2>
          <span>{totalDepartments} departments</span>
        </div>

        {departments.length === 0 ? (
          <div className={styles.emptyState}>
            <h3>No departments yet</h3>
            <p>Add your first department to get started.</p>
          </div>
        ) : (
          <div className={styles.departmentGrid}>
            {departments.map((department) => {
              const departmentEmployees = employees.filter(
                (employee) => employee.department === department.name,
              );

              return (
                <div className={styles.departmentCard} key={department.id}>
                  <div className={styles.cardTop}>
                    <div className={styles.departmentIcon}>
                      {department.name.charAt(0).toUpperCase()}
                    </div>

                    <span className={styles.employeeCount}>
                      {departmentEmployees.length} employees
                    </span>
                  </div>

                  <h3>{department.name}</h3>

                  <p className={styles.description}>{department.description}</p>

                  <div className={styles.cardActions}>
                    <button
                      type="button"
                      onClick={() => handleEdit(department)}
                      className={styles.editButton}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(department)}
                      className={styles.deleteButton}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </DashboardLayout>
  );
}

export default Departments;
