import { useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import { useEmployees } from "../context/EmployeesContext";
import { useActivity } from "../context/ActivityContext";
import styles from "./Employees.module.css";

function Employees() {
  const { employees, setEmployees } = useEmployees();
  const { addActivity } = useActivity();

  const [showForm, setShowForm] = useState(false);
  const [editingEmployeeId, setEditingEmployeeId] = useState(null);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "",
    department: "",
    employmentType: "Full-time",
    joinDate: "",
  });

  const departments = [
    ...new Set(employees.map((employee) => employee.department)),
  ];

  const filteredEmployees = employees.filter((employee) => {
    const search = searchTerm.trim().toLowerCase();

    const matchesSearch =
      employee.name.toLowerCase().includes(search) ||
      employee.email.toLowerCase().includes(search) ||
      employee.role.toLowerCase().includes(search);

    const matchesDepartment =
      selectedDepartment === "All" ||
      employee.department === selectedDepartment;

    const matchesStatus =
      selectedStatus === "All" || employee.status === selectedStatus;

    return matchesSearch && matchesDepartment && matchesStatus;
  });

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData({
      ...formData,
      [name]: value,
    });

    setError("");
  }

  function handleEdit(employee) {
    setEditingEmployeeId(employee.id);

    setFormData({
      name: employee.name,
      email: employee.email,
      role: employee.role,
      department: employee.department,
      employmentType: employee.employmentType || "Full-time",
      joinDate: employee.joinDate || "",
    });

    setError("");
    setShowForm(true);
  }

  function handleSubmit(event) {
    event.preventDefault();

    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim().toLowerCase();
    const trimmedRole = formData.role.trim();

    if (
      !trimmedName ||
      !trimmedEmail ||
      !trimmedRole ||
      !formData.department ||
      !formData.joinDate
    ) {
      setError("Please fill in all fields.");
      return;
    }

    const emailExists = employees.some(
      (employee) =>
        employee.email.toLowerCase() === trimmedEmail &&
        employee.id !== editingEmployeeId,
    );

    if (emailExists) {
      setError("An employee with this email already exists.");
      return;
    }

    if (editingEmployeeId !== null) {
      setEmployees(
        employees.map((employee) =>
          employee.id === editingEmployeeId
            ? {
                ...employee,
                name: trimmedName,
                email: trimmedEmail,
                role: trimmedRole,
                department: formData.department,
                employmentType: formData.employmentType,
                joinDate: formData.joinDate,
              }
            : employee,
        ),
      );

      addActivity(`Updated employee: ${trimmedName}`);
    } else {
      const newEmployee = {
        id: Date.now(),
        name: trimmedName,
        email: trimmedEmail,
        role: trimmedRole,
        department: formData.department,
        employmentType: formData.employmentType,
        status: "Active",
        joinDate: formData.joinDate,
      };

      setEmployees([...employees, newEmployee]);

      addActivity(`Added employee: ${trimmedName}`);
    }

    handleCancel();
  }

  function handleDelete(employeeId) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this employee?",
    );

    if (confirmDelete) {
      const deletedEmployee = employees.find(
        (employee) => employee.id === employeeId,
      );

      setEmployees(employees.filter((employee) => employee.id !== employeeId));

      if (deletedEmployee) {
        addActivity(`Deleted employee: ${deletedEmployee.name}`);
      }
    }
  }

  function handleStatusChange(employeeId) {
    const selectedEmployee = employees.find(
      (employee) => employee.id === employeeId,
    );

    if (!selectedEmployee) {
      return;
    }

    const newStatus =
      selectedEmployee.status === "Active" ? "Inactive" : "Active";

    setEmployees(
      employees.map((employee) =>
        employee.id === employeeId
          ? {
              ...employee,
              status: newStatus,
            }
          : employee,
      ),
    );

    addActivity(
      `Changed employee status: ${selectedEmployee.name} from ${selectedEmployee.status} to ${newStatus}`,
    );
  }

  function handleCancel() {
    setShowForm(false);
    setEditingEmployeeId(null);
    setError("");

    setFormData({
      name: "",
      email: "",
      role: "",
      department: "",
      employmentType: "Full-time",
      joinDate: "",
    });
  }

  return (
    <DashboardLayout>
      <section className={styles.employees}>
        <div className={styles.heading}>
          <div>
            <h1>Employees</h1>
            <p>Manage your company's employees and their information.</p>
          </div>

          <button
            type="button"
            onClick={() => {
              if (showForm) {
                handleCancel();
              } else {
                setEditingEmployeeId(null);
                setFormData({
                  name: "",
                  email: "",
                  role: "",
                  department: "",
                  employmentType: "Full-time",
                  joinDate: new Date().toISOString().split("T")[0],
                });
                setError("");
                setShowForm(true);
              }
            }}
          >
            {showForm ? "Close Form" : "+ Add Employee"}
          </button>
        </div>

        {showForm && (
          <form className={styles.employeeForm} onSubmit={handleSubmit}>
            <h2>
              {editingEmployeeId !== null
                ? "Edit Employee"
                : "Add New Employee"}
            </h2>

            <div className={styles.formGrid}>
              <input
                type="text"
                name="name"
                placeholder="Full name"
                value={formData.name}
                onChange={handleChange}
                required
              />

              <input
                type="email"
                name="email"
                placeholder="Email address"
                value={formData.email}
                onChange={handleChange}
                required
              />

              <input
                type="text"
                name="role"
                placeholder="Job role"
                value={formData.role}
                onChange={handleChange}
                required
              />

              <select
                name="department"
                value={formData.department}
                onChange={handleChange}
                required
              >
                <option value="">Select department</option>
                <option value="Engineering">Engineering</option>
                <option value="Design">Design</option>
                <option value="Human Resources">Human Resources</option>
                <option value="Marketing">Marketing</option>
                <option value="Finance">Finance</option>
                <option value="Product">Product</option>
                <option value="Operations">Operations</option>
              </select>

              <select
                name="employmentType"
                value={formData.employmentType}
                onChange={handleChange}
              >
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Internship">Internship</option>
              </select>

              <input
                type="date"
                name="joinDate"
                value={formData.joinDate}
                onChange={handleChange}
                required
              />
            </div>

            {error && <p className={styles.formError}>{error}</p>}

            <div className={styles.formActions}>
              <button type="submit">
                {editingEmployeeId !== null
                  ? "Update Employee"
                  : "Save Employee"}
              </button>

              <button type="button" onClick={handleCancel}>
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className={styles.stats}>
          <div className={styles.statCard}>
            <p>Total Employees</p>
            <h2>{employees.length}</h2>
          </div>

          <div className={styles.statCard}>
            <p>Active Employees</p>
            <h2>
              {
                employees.filter((employee) => employee.status === "Active")
                  .length
              }
            </h2>
          </div>

          <div className={styles.statCard}>
            <p>Departments</p>
            <h2>{departments.length}</h2>
          </div>
        </div>

        <div className={styles.filters}>
          <input
            type="text"
            placeholder="Search by name, email or role..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />

          <select
            value={selectedDepartment}
            onChange={(event) => setSelectedDepartment(event.target.value)}
          >
            <option value="All">All Departments</option>

            {departments.map((department) => (
              <option key={department} value={department}>
                {department}
              </option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(event) => setSelectedStatus(event.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        <div className={styles.employeeSection}>
          <h2>All Employees ({filteredEmployees.length})</h2>

          <div className={styles.employeeList}>
            {filteredEmployees.map((employee) => (
              <div className={styles.employeeCard} key={employee.id}>
                <div className={styles.avatar}>{employee.name.charAt(0)}</div>

                <div className={styles.employeeInfo}>
                  <h3>{employee.name}</h3>
                  <p>{employee.email}</p>
                </div>

                <div className={styles.employeeRole}>
                  <p>{employee.role}</p>
                  <span>{employee.department}</span>
                </div>

                <div className={styles.statusActions}>
                  <span
                    className={
                      employee.status === "Active"
                        ? styles.active
                        : styles.inactive
                    }
                  >
                    {employee.status}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleStatusChange(employee.id)}
                  >
                    Mark as{" "}
                    {employee.status === "Active" ? "Inactive" : "Active"}
                  </button>
                </div>

                <div className={styles.employeeActions}>
                  <button type="button" onClick={() => handleEdit(employee)}>
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(employee.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}

            {filteredEmployees.length === 0 && (
              <p>No employees match your search or filters.</p>
            )}
          </div>
        </div>
      </section>
    </DashboardLayout>
  );
}

export default Employees;
