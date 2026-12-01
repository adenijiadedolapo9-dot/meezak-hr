import { useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import { useLeave } from "../context/LeaveContext";
import { useEmployees } from "../context/EmployeesContext";
import { useLeavePolicy } from "../context/LeavePolicyContext";
import { usePublicHolidays } from "../context/PublicHolidaysContext";
import { formatDate } from "../utils/formatDate";
import styles from "./EmployeeLeave.module.css";

function EmployeeLeave() {
  const { leaves, setLeaves } = useLeave();
  const { employees } = useEmployees();
  const { policies } = useLeavePolicy();
  const { publicHolidays } = usePublicHolidays();

  const safeLeaves = Array.isArray(leaves) ? leaves : [];
  const safeEmployees = Array.isArray(employees) ? employees : [];
  const safePublicHolidays = Array.isArray(publicHolidays)
    ? publicHolidays
    : [];

  const holidayDates = new Set(
    safePublicHolidays.map((holiday) => holiday.date),
  );

  const employeeId = localStorage.getItem("meezak-user-id");
  const employeeEmail = localStorage.getItem("meezak-user-email");
  const userRole = localStorage.getItem("meezak-user-role");

  const isHR = userRole === "HR Administrator";

  const employee = isHR
    ? {
        id: "hr-administrator",
        name: "HR Administrator",
        department: "Human Resources",
        email: employeeEmail,
      }
    : safeEmployees.find(
        (item) =>
          String(item.id) === String(employeeId) ||
          item.email?.trim().toLowerCase() ===
            employeeEmail?.trim().toLowerCase(),
      );

  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    leaveType: "Annual Leave",
    startDate: "",
    endDate: "",
    reason: "",
  });

  const employeeRequests = safeLeaves.filter(
    (request) => String(request.employeeId) === String(employee?.id),
  );

  function formatLocalDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

  function calculateWorkingDays(startDate, endDate) {
    if (!startDate || !endDate) return 0;

    const start = new Date(`${startDate}T00:00:00`);
    const end = new Date(`${endDate}T00:00:00`);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return 0;
    }

    if (end < start) return 0;

    let days = 0;

    while (start <= end) {
      const day = start.getDay();
      const currentDate = formatLocalDate(start);

      const isWeekend = day === 0 || day === 6;
      const isPublicHoliday = holidayDates.has(currentDate);

      if (!isWeekend && !isPublicHoliday) {
        days += 1;
      }

      start.setDate(start.getDate() + 1);
    }

    return days;
  }

  function getApprovedDays(leaveType) {
    return employeeRequests
      .filter(
        (request) =>
          request.status === "Approved" && request.leaveType === leaveType,
      )
      .reduce(
        (total, request) =>
          total + calculateWorkingDays(request.startDate, request.endDate),
        0,
      );
  }

  const annualAllowance = Number(policies?.annual?.days) || 0;
  const sickAllowance = Number(policies?.sick?.days) || 0;

  const annualUsed = getApprovedDays("Annual Leave");
  const sickUsed = getApprovedDays("Sick Leave");

  const annualRemaining = Math.max(0, annualAllowance - annualUsed);
  const sickRemaining = Math.max(0, sickAllowance - sickUsed);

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

    if (!employee) {
      setError("Your employee profile could not be found.");
      return;
    }

    if (formData.startDate < new Date().toISOString().split("T")[0]) {
      setError("Start date cannot be in the past.");
      return;
    }

    if (formData.endDate < formData.startDate) {
      setError("End date cannot be before start date.");
      return;
    }

    if (!formData.reason.trim()) {
      setError("Please provide a reason for your leave.");
      return;
    }

    const newRequest = {
      id: Date.now(),
      employeeId: employee.id,
      employeeName: employee.name,
      department: employee.department,
      leaveType: formData.leaveType,
      startDate: formData.startDate,
      endDate: formData.endDate,
      reason: formData.reason.trim(),
      status: "Pending",
      appliedDate: new Date().toISOString().split("T")[0],
    };

    setLeaves((previous) => [
      ...(Array.isArray(previous) ? previous : []),
      newRequest,
    ]);

    setFormData({
      leaveType: "Annual Leave",
      startDate: "",
      endDate: "",
      reason: "",
    });

    setShowForm(false);
    setError("");
  }

  return (
    <DashboardLayout>
      <section className={styles.employeeLeave}>
        <div className={styles.heading}>
          <div>
            <h1>My Leave</h1>
            <p>Apply for leave and track your applications.</p>
          </div>

          <button
            type="button"
            className={styles.applyButton}
            onClick={() => {
              setShowForm(!showForm);
              setError("");
            }}
            disabled={!employee}
          >
            {showForm ? "Close Form" : "+ Apply for Leave"}
          </button>
        </div>

        {!employee ? (
          <div className={styles.emptyState}>
            <h3>Employee profile not found</h3>
            <p>Please contact HR to check your employee account.</p>
          </div>
        ) : (
          <>
            <div className={styles.employeeSelect}>
              <label>Employee</label>
              <p>
                {employee.name} — {employee.department}
              </p>
            </div>

            <div className={styles.balanceSection}>
              <div className={styles.balanceHeading}>
                <h2>My Leave Balance</h2>
                <p>Only approved leave applications reduce your balance.</p>
              </div>

              <div className={styles.balanceGrid}>
                <div className={styles.balanceCard}>
                  <span>Annual Leave</span>
                  <h3>
                    {annualRemaining} <small>days left</small>
                  </h3>
                  <div className={styles.balanceDetails}>
                    <span>Allowance: {annualAllowance} days</span>
                    <span>Used: {annualUsed} days</span>
                  </div>
                  <div className={styles.progressTrack}>
                    <div
                      className={styles.progressFill}
                      style={{
                        width: `${
                          annualAllowance > 0
                            ? Math.min(
                                100,
                                (annualUsed / annualAllowance) * 100,
                              )
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>

                <div className={styles.balanceCard}>
                  <span>Sick Leave</span>
                  <h3>
                    {sickRemaining} <small>days left</small>
                  </h3>
                  <div className={styles.balanceDetails}>
                    <span>Allowance: {sickAllowance} days</span>
                    <span>Used: {sickUsed} days</span>
                  </div>
                  <div className={styles.progressTrack}>
                    <div
                      className={styles.progressFill}
                      style={{
                        width: `${
                          sickAllowance > 0
                            ? Math.min(100, (sickUsed / sickAllowance) * 100)
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {showForm && (
              <form className={styles.form} onSubmit={handleSubmit}>
                <h2>Leave Application</h2>

                <div className={styles.formGrid}>
                  <div className={styles.field}>
                    <label>Leave Type</label>
                    <select
                      name="leaveType"
                      value={formData.leaveType}
                      onChange={handleChange}
                    >
                      <option>Annual Leave</option>
                      <option>Sick Leave</option>
                      <option>Casual Leave</option>
                      <option>Maternity Leave</option>
                      <option>Paternity Leave</option>
                    </select>
                  </div>

                  <div className={styles.field}>
                    <label>Start Date</label>
                    <input
                      type="date"
                      name="startDate"
                      value={formData.startDate}
                      onChange={handleChange}
                      min={new Date().toISOString().split("T")[0]}
                      required
                    />
                  </div>

                  <div className={styles.field}>
                    <label>End Date</label>
                    <input
                      type="date"
                      name="endDate"
                      value={formData.endDate}
                      onChange={handleChange}
                      min={
                        formData.startDate ||
                        new Date().toISOString().split("T")[0]
                      }
                      required
                    />
                  </div>

                  <div className={styles.fieldFull}>
                    <label>Reason for Leave</label>
                    <textarea
                      name="reason"
                      value={formData.reason}
                      onChange={handleChange}
                      placeholder="Explain why you are requesting leave"
                      required
                    />
                  </div>
                </div>

                {error && <p className={styles.formError}>{error}</p>}

                <button type="submit" className={styles.submitButton}>
                  Submit Application
                </button>
              </form>
            )}

            <div className={styles.tableCard}>
              <div className={styles.tableHeading}>
                <div>
                  <h2>My Leave Applications</h2>
                  <p>Track the status of your leave requests.</p>
                </div>
              </div>

              {employeeRequests.length === 0 ? (
                <div className={styles.emptyState}>
                  <h3>No applications yet</h3>
                  <p>Your leave applications will appear here.</p>
                </div>
              ) : (
                <div className={styles.tableWrapper}>
                  <table>
                    <thead>
                      <tr>
                        <th>Leave Type</th>
                        <th>Start Date</th>
                        <th>End Date</th>
                        <th>Reason</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {employeeRequests.map((request) => (
                        <tr key={request.id}>
                          <td>{request.leaveType}</td>
                          <td>{formatDate(request.startDate)}</td>
                          <td>{formatDate(request.endDate)}</td>
                          <td>{request.reason}</td>
                          <td>
                            <span
                              className={
                                request.status === "Approved"
                                  ? styles.approved
                                  : request.status === "Rejected"
                                    ? styles.rejected
                                    : styles.pending
                              }
                            >
                              {request.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </section>
    </DashboardLayout>
  );
}

export default EmployeeLeave;
