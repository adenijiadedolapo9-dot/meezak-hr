import { useMemo, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import { usePayroll } from "../context/PayrollContext";
import { useEmployees } from "../context/EmployeesContext";
import { formatCurrency } from "../utils/formatCurrency";
import styles from "./Payroll.module.css";

function Payroll() {
  const { salaryRecords, setSalaryRecords } = usePayroll();
  const { employees } = useEmployees();

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMonth, setSelectedMonth] = useState(
    new Date().toISOString().slice(0, 7),
  );
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    employeeId: "",
    month: new Date().toISOString().slice(0, 7),
    basicSalary: "",
    allowances: "0",
    deductions: "0",
  });

  const filteredRecords = useMemo(() => {
    return salaryRecords.filter((record) => {
      const employee = employees.find(
        (item) => String(item.id) === String(record.employeeId),
      );

      const search = searchTerm.toLowerCase();

      const matchesSearch =
        (employee?.name || "").toLowerCase().includes(search) ||
        (employee?.email || "").toLowerCase().includes(search);

      return matchesSearch && record.month === selectedMonth;
    });
  }, [salaryRecords, employees, searchTerm, selectedMonth]);

  const totalGross = filteredRecords.reduce(
    (total, record) =>
      total + Number(record.basicSalary || 0) + Number(record.allowances || 0),
    0,
  );

  const totalDeductions = filteredRecords.reduce(
    (total, record) => total + Number(record.deductions || 0),
    0,
  );

  const totalNet = totalGross - totalDeductions;

  const paidCount = filteredRecords.filter(
    (record) => record.paymentStatus === "Paid",
  ).length;

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  }

  function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!formData.employeeId || !formData.month || !formData.basicSalary) {
      setError("Please select an employee, month and basic salary.");
      return;
    }

    const basicSalary = Number(formData.basicSalary);
    const allowances = Number(formData.allowances);
    const deductions = Number(formData.deductions);

    if (
      !Number.isFinite(basicSalary) ||
      !Number.isFinite(allowances) ||
      !Number.isFinite(deductions) ||
      basicSalary <= 0 ||
      allowances < 0 ||
      deductions < 0
    ) {
      setError("Enter valid salary amounts. Amounts cannot be negative.");
      return;
    }

    const duplicate = salaryRecords.some(
      (record) =>
        String(record.employeeId) === String(formData.employeeId) &&
        record.month === formData.month,
    );

    if (duplicate) {
      setError("A salary record already exists for this employee and month.");
      return;
    }

    const newRecord = {
      id: Date.now(),
      employeeId: formData.employeeId,
      month: formData.month,
      basicSalary,
      allowances,
      deductions,
      paymentStatus: "Pending",
      createdAt: new Date().toISOString(),
    };

    setSalaryRecords((previous) => [...previous, newRecord]);

    setSelectedMonth(formData.month);
    setSearchTerm("");

    setFormData({
      employeeId: "",
      month: formData.month,
      basicSalary: "",
      allowances: "0",
      deductions: "0",
    });

    setShowForm(false);
  }

  function updatePaymentStatus(recordId, status) {
    setSalaryRecords((previous) =>
      previous.map((record) =>
        record.id === recordId
          ? {
              ...record,
              paymentStatus: status,
              paidAt: status === "Paid" ? new Date().toISOString() : null,
            }
          : record,
      ),
    );
  }

  return (
    <DashboardLayout>
      <section className={styles.payroll}>
        <div className={styles.heading}>
          <div>
            <h1>Payroll Management</h1>
            <p>Manage employee salaries and monthly payroll records.</p>
          </div>

          <button
            type="button"
            className={styles.addButton}
            onClick={() => {
              setShowForm((previous) => !previous);
              setError("");
            }}
          >
            {showForm ? "Close Form" : "+ Add Salary Record"}
          </button>
        </div>

        {showForm && (
          <div className={styles.recordsCard}>
            <div className={styles.recordsHeading}>
              <div>
                <h2>Add Employee Salary</h2>
                <p>Enter the employee's salary information for the month.</p>
              </div>
            </div>

            {employees.length === 0 ? (
              <p>
                No employees found. Add employees before creating payroll
                records.
              </p>
            ) : (
              <form className={styles.payrollForm} onSubmit={handleSubmit}>
                <div className={styles.formGrid}>
                  <label>
                    Employee
                    <select
                      name="employeeId"
                      value={formData.employeeId}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select employee</option>

                      {employees.map((employee) => (
                        <option key={employee.id} value={employee.id}>
                          {employee.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Payroll Month
                    <input
                      type="month"
                      name="month"
                      value={formData.month}
                      onChange={handleChange}
                      required
                    />
                  </label>

                  <label>
                    Basic Salary
                    <input
                      type="number"
                      name="basicSalary"
                      min="0.01"
                      step="0.01"
                      value={formData.basicSalary}
                      onChange={handleChange}
                      placeholder="Enter basic salary"
                      required
                    />
                  </label>

                  <label>
                    Allowances
                    <input
                      type="number"
                      name="allowances"
                      min="0"
                      step="0.01"
                      value={formData.allowances}
                      onChange={handleChange}
                    />
                  </label>

                  <label>
                    Deductions
                    <input
                      type="number"
                      name="deductions"
                      min="0"
                      step="0.01"
                      value={formData.deductions}
                      onChange={handleChange}
                    />
                  </label>
                </div>

                {error && <p className={styles.formError}>{error}</p>}

                <button type="submit" className={styles.saveButton}>
                  Save Salary Record
                </button>
              </form>
            )}
          </div>
        )}

        <div className={styles.summary}>
          <div className={styles.summaryCard}>
            <p>Employees on Payroll</p>
            <h2>{filteredRecords.length}</h2>
          </div>

          <div className={styles.summaryCard}>
            <p>Total Gross Salary</p>
            <h2>{formatCurrency(totalGross)}</h2>
          </div>

          <div className={styles.summaryCard}>
            <p>Total Deductions</p>
            <h2>{formatCurrency(totalDeductions)}</h2>
          </div>

          <div className={styles.summaryCard}>
            <p>Total Net Salary</p>
            <h2>{formatCurrency(totalNet)}</h2>
          </div>
        </div>

        <div className={styles.recordsCard}>
          <div className={styles.recordsHeading}>
            <div>
              <h2>Salary Records</h2>
              <p>
                {paidCount} of {filteredRecords.length} employees marked as paid
              </p>
            </div>

            <input
              type="month"
              value={selectedMonth}
              onChange={(event) => setSelectedMonth(event.target.value)}
            />
          </div>

          <input
            type="search"
            className={styles.search}
            placeholder="Search employee by name or email..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />

          {filteredRecords.length === 0 ? (
            <div className={styles.emptyState}>
              <h3>No payroll records found</h3>
              <p>
                There are no salary records for this month. Add employee salary
                information to get started.
              </p>
            </div>
          ) : (
            <div className={styles.tableWrapper}>
              <table className={styles.payrollTable}>
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Basic Salary</th>
                    <th>Allowances</th>
                    <th>Deductions</th>
                    <th>Net Salary</th>
                    <th>Payment Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredRecords.map((record) => {
                    const employee = employees.find(
                      (item) => String(item.id) === String(record.employeeId),
                    );

                    const gross =
                      Number(record.basicSalary || 0) +
                      Number(record.allowances || 0);

                    const net = gross - Number(record.deductions || 0);
                    const isPaid = record.paymentStatus === "Paid";

                    return (
                      <tr key={record.id}>
                        <td data-label="Employee">
                          <strong>
                            {employee?.name || "Unknown Employee"}
                          </strong>
                          <span className={styles.email}>
                            {employee?.email || ""}
                          </span>
                        </td>

                        <td data-label="Basic Salary">
                          {formatCurrency(record.basicSalary)}
                        </td>

                        <td data-label="Allowances">
                          {formatCurrency(record.allowances)}
                        </td>

                        <td data-label="Deductions">
                          {formatCurrency(record.deductions)}
                        </td>

                        <td
                          data-label="Net Salary"
                          className={styles.netSalary}
                        >
                          {formatCurrency(net)}
                        </td>

                        <td data-label="Payment Status">
                          <span
                            className={`${styles.paymentStatus} ${
                              isPaid ? styles.paid : styles.pending
                            }`}
                          >
                            {isPaid ? "Paid" : "Pending"}
                          </span>
                        </td>

                        <td data-label="Action">
                          <button
                            type="button"
                            className={styles.paymentButton}
                            onClick={() =>
                              updatePaymentStatus(
                                record.id,
                                isPaid ? "Pending" : "Paid",
                              )
                            }
                          >
                            {isPaid ? "Mark Pending" : "Mark Paid"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </DashboardLayout>
  );
}

export default Payroll;
