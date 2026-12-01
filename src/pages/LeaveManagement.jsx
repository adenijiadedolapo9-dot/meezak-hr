import { useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import { useLeave } from "../context/LeaveContext";
import { useEmployees } from "../context/EmployeesContext";
import styles from "./LeaveManagement.module.css";

function LeaveManagement() {
  const { leaveRequests, setLeaveRequests } = useLeave();
  const { employees } = useEmployees();

  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    employeeId: "",
    leaveType: "Annual Leave",
    startDate: "",
    endDate: "",
    reason: "",
  });

  const pendingCount = leaveRequests.filter(
    (request) => request.status === "Pending",
  ).length;

  const approvedCount = leaveRequests.filter(
    (request) => request.status === "Approved",
  ).length;

  const rejectedCount = leaveRequests.filter(
    (request) => request.status === "Rejected",
  ).length;

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    const employee = employees.find(
      (item) => String(item.id) === formData.employeeId,
    );

    if (!employee) {
      alert("Please select an employee.");
      return;
    }

    if (formData.endDate < formData.startDate) {
      alert("End date cannot be before start date.");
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
      reason: formData.reason,
      status: "Pending",
      submittedAt: new Date().toISOString(),
    };

    setLeaveRequests((previous) => [newRequest, ...previous]);

    setFormData({
      employeeId: "",
      leaveType: "Annual Leave",
      startDate: "",
      endDate: "",
      reason: "",
    });

    setShowForm(false);
  }

  function updateStatus(id, status) {
    setLeaveRequests((previous) =>
      previous.map((request) =>
        request.id === id ? { ...request, status } : request,
      ),
    );
  }

  return (
    <DashboardLayout>
      <section className={styles.leave}>
        <div className={styles.heading}>
          <div>
            <h1>Leave Management</h1>
            <p>Review and manage employee leave requests.</p>
          </div>

          <button
            className={styles.addButton}
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? "Close Form" : "+ Add Leave Request"}
          </button>
        </div>

        <div className={styles.stats}>
          <div className={styles.statCard}>
            <p>Total Requests</p>
            <h2>{leaveRequests.length}</h2>
          </div>

          <div className={styles.statCard}>
            <p>Pending</p>
            <h2>{pendingCount}</h2>
          </div>

          <div className={styles.statCard}>
            <p>Approved</p>
            <h2>{approvedCount}</h2>
          </div>

          <div className={styles.statCard}>
            <p>Rejected</p>
            <h2>{rejectedCount}</h2>
          </div>
        </div>

        {showForm && (
          <form className={styles.form} onSubmit={handleSubmit}>
            <h2>Add Leave Request</h2>

            <div className={styles.formGrid}>
              <div className={styles.field}>
                <label>Employee</label>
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
              </div>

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
                  min={formData.startDate || undefined}
                  required
                />
              </div>

              <div className={styles.fieldFull}>
                <label>Reason</label>
                <textarea
                  name="reason"
                  value={formData.reason}
                  onChange={handleChange}
                  placeholder="Enter reason for leave"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className={styles.submitButton}
              disabled={employees.length === 0}
            >
              Submit Request
            </button>

            {employees.length === 0 && (
              <p>Please add employees before creating a leave request.</p>
            )}
          </form>
        )}

        <div className={styles.tableCard}>
          <div className={styles.tableHeading}>
            <div>
              <h2>Leave Requests</h2>
              <p>All employee leave applications.</p>
            </div>
          </div>

          {leaveRequests.length === 0 ? (
            <div className={styles.emptyState}>
              <h3>No leave requests yet</h3>
              <p>New leave requests will appear here.</p>
            </div>
          ) : (
            <div className={styles.tableWrapper}>
              <table>
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Leave Type</th>
                    <th>Start Date</th>
                    <th>End Date</th>
                    <th>Reason</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {leaveRequests.map((request) => (
                    <tr key={request.id}>
                      <td>
                        <div className={styles.employee}>
                          <div className={styles.avatar}>
                            {request.employeeName.charAt(0).toUpperCase()}
                          </div>
                          <strong>{request.employeeName}</strong>
                        </div>
                      </td>

                      <td>{request.leaveType}</td>
                      <td>{request.startDate}</td>
                      <td>{request.endDate}</td>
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

                      <td>
                        {request.status === "Pending" ? (
                          <div className={styles.actions}>
                            <button
                              className={styles.approveButton}
                              onClick={() =>
                                updateStatus(request.id, "Approved")
                              }
                            >
                              Approve
                            </button>

                            <button
                              className={styles.rejectButton}
                              onClick={() =>
                                updateStatus(request.id, "Rejected")
                              }
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className={styles.completed}>Reviewed</span>
                        )}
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

export default LeaveManagement;
