import { Link } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";
import { useEmployees } from "../context/EmployeesContext";
import { useLeave } from "../context/LeaveContext";
import { useAttendance } from "../context/AttendanceContext";
import styles from "./EmployeeDashboard.module.css";

function EmployeeDashboard() {
  const employeeContext = useEmployees();
  const leaveContext = useLeave();
  const attendanceContext = useAttendance();

  const employees = Array.isArray(employeeContext?.employees)
    ? employeeContext.employees
    : [];

  const leaveRequests = Array.isArray(leaveContext?.leaveRequests)
    ? leaveContext.leaveRequests
    : [];

  const attendance = Array.isArray(attendanceContext?.attendance)
    ? attendanceContext.attendance
    : [];

  const employeeId = localStorage.getItem("meezak-user-id");
  const employeeEmail = localStorage.getItem("meezak-user-email");

  const employee = employees.find(
    (item) =>
      String(item.id) === String(employeeId) ||
      item.email?.trim().toLowerCase() === employeeEmail?.trim().toLowerCase(),
  );

  const myLeaveRequests = leaveRequests.filter(
    (request) => String(request.employeeId) === String(employee?.id),
  );

  const myAttendance = attendance.filter(
    (record) => String(record.employeeId) === String(employee?.id),
  );

  const pendingLeaves = myLeaveRequests.filter(
    (request) => request.status === "Pending",
  ).length;

  const approvedLeaves = myLeaveRequests.filter(
    (request) => request.status === "Approved",
  ).length;

  return (
    <DashboardLayout>
      <section className={styles.dashboard}>
        <div className={styles.heading}>
          <div>
            <h1>Employee Dashboard</h1>
            <p>Welcome to your Meezak HR employee portal.</p>
          </div>
        </div>

        {!employee ? (
          <div className={styles.emptyState}>
            <h2>Employee profile not found</h2>
            <p>
              Your account could not be matched to an employee record. Please
              contact HR for assistance.
            </p>
          </div>
        ) : (
          <>
            <div className={styles.welcomeCard}>
              <div>
                <p>Welcome back,</p>
                <h2>{employee.name}</h2>
                <span>{employee.role}</span>
              </div>

              <div className={styles.avatar}>
                {employee.name.charAt(0).toUpperCase()}
              </div>
            </div>

            <div className={styles.stats}>
              <div className={styles.statCard}>
                <p>Department</p>
                <h3>{employee.department}</h3>
              </div>

              <div className={styles.statCard}>
                <p>Attendance Records</p>
                <h3>{myAttendance.length}</h3>
              </div>

              <div className={styles.statCard}>
                <p>Pending Leave</p>
                <h3>{pendingLeaves}</h3>
              </div>

              <div className={styles.statCard}>
                <p>Approved Leave</p>
                <h3>{approvedLeaves}</h3>
              </div>
            </div>

            <div className={styles.quickActions}>
              <h2>Quick Actions</h2>

              <div className={styles.actionGrid}>
                <Link to="/my-leave" className={styles.actionCard}>
                  <h3>Apply for Leave</h3>
                  <p>Submit a new leave application.</p>
                </Link>

                <Link to="/my-leave" className={styles.actionCard}>
                  <h3>My Leave Requests</h3>
                  <p>Check the status of your applications.</p>
                </Link>

                <Link to="/my-payslips" className={styles.actionCard}>
                  <h3>My Payslips</h3>
                  <p>View your monthly salary records.</p>
                </Link>
              </div>
            </div>

            <div className={styles.profileCard}>
              <h2>My Information</h2>

              <div className={styles.profileDetails}>
                <div>
                  <span>Full Name</span>
                  <strong>{employee.name}</strong>
                </div>

                <div>
                  <span>Email Address</span>
                  <strong>{employee.email}</strong>
                </div>

                <div>
                  <span>Job Role</span>
                  <strong>{employee.role}</strong>
                </div>

                <div>
                  <span>Department</span>
                  <strong>{employee.department}</strong>
                </div>

                <div>
                  <span>Employment Status</span>
                  <strong>{employee.status}</strong>
                </div>

                <div>
                  <span>Employment Type</span>
                  <strong>{employee.employmentType}</strong>
                </div>
              </div>
            </div>
          </>
        )}
      </section>
    </DashboardLayout>
  );
}

export default EmployeeDashboard;
