import { useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import { useEmployees } from "../context/EmployeesContext";
import { useAttendance } from "../context/AttendanceContext";
import { usePublicHolidays } from "../context/PublicHolidaysContext";
import { formatDate } from "../utils/formatDate";
import styles from "./Attendance.module.css";

function Attendance() {
  const { employees } = useEmployees();
  const { attendance } = useAttendance();
  const { publicHolidays } = usePublicHolidays();

  const [selectedDate, setSelectedDate] = useState(() => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const todayAttendance = attendance.filter(
    (record) => record.date === selectedDate,
  );

  const presentCount = todayAttendance.filter(
    (record) => record.status === "Present",
  ).length;

  const lateCount = todayAttendance.filter(
    (record) => record.status === "Late",
  ).length;

  const noRecordCount = employees.filter(
    (employee) =>
      !todayAttendance.some((record) => record.employeeId === employee.id),
  ).length;

  const formattedDate = new Date(`${selectedDate}T00:00:00`).toLocaleDateString(
    "en-NG",
    {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    },
  );

  const [selectedYear, selectedMonth] = selectedDate.split("-").map(Number);

  const monthStart = new Date(selectedYear, selectedMonth - 1, 1);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const selectedDateObject = new Date(`${selectedDate}T00:00:00`);

  const reportEndDate = selectedDateObject < today ? selectedDateObject : today;

  const workingDates = [];

  for (
    let date = new Date(monthStart);
    date <= reportEndDate;
    date.setDate(date.getDate() + 1)
  ) {
    const dateKey = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
    ].join("-");

    const isWeekend = date.getDay() === 0 || date.getDay() === 6;

    const isPublicHoliday = publicHolidays.some(
      (holiday) => holiday.date === dateKey,
    );

    if (!isWeekend && !isPublicHoliday) {
      workingDates.push(dateKey);
    }
  }

  const monthlyAttendanceRecords = attendance.filter(
    (record) =>
      workingDates.includes(record.date) &&
      employees.some((employee) => employee.id === record.employeeId),
  );

  const monthlyPresentCount = monthlyAttendanceRecords.filter(
    (record) => record.status === "Present",
  ).length;

  const monthlyLateCount = monthlyAttendanceRecords.filter(
    (record) => record.status === "Late",
  ).length;

  const monthlyMissingCount = Math.max(
    0,
    employees.length * workingDates.length - monthlyAttendanceRecords.length,
  );

  const monthlyEmployeeAttendance = employees.map((employee) => {
    const employeeRecords = monthlyAttendanceRecords.filter(
      (record) => record.employeeId === employee.id,
    );

    return {
      id: employee.id,
      name: employee.name,
      department: employee.department,
      present: employeeRecords.filter((record) => record.status === "Present")
        .length,
      late: employeeRecords.filter((record) => record.status === "Late").length,
      missing: Math.max(0, workingDates.length - employeeRecords.length),
      attendanceRate:
        workingDates.length === 0
          ? 0
          : Math.round((employeeRecords.length / workingDates.length) * 100),
    };
  });

  const departmentAttendance = [
    ...new Set(employees.map((employee) => employee.department)),
  ].map((department) => {
    const departmentEmployees = employees.filter(
      (employee) => employee.department === department,
    );

    const departmentRecords = todayAttendance.filter((record) =>
      departmentEmployees.some((employee) => employee.id === record.employeeId),
    );

    return {
      department,
      total: departmentEmployees.length,
      present: departmentRecords.filter((record) => record.status === "Present")
        .length,
      late: departmentRecords.filter((record) => record.status === "Late")
        .length,
      noRecord: departmentEmployees.filter(
        (employee) =>
          !todayAttendance.some((record) => record.employeeId === employee.id),
      ).length,
    };
  });

  const filteredEmployees = employees.filter((employee) => {
    const search = searchTerm.toLowerCase().trim();

    const matchesSearch =
      employee.name.toLowerCase().includes(search) ||
      employee.email.toLowerCase().includes(search) ||
      employee.department.toLowerCase().includes(search);

    const record = todayAttendance.find(
      (item) => item.employeeId === employee.id,
    );

    const employeeStatus = record?.status || "No Record";

    const matchesStatus =
      statusFilter === "All" || employeeStatus === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <DashboardLayout>
      <section className={styles.attendance}>
        <div className={styles.heading}>
          <div>
            <h1>Attendance</h1>
            <p>
              Monitor employee attendance from the company's biometric
              attendance machine.
            </p>
          </div>

          <div className={styles.date}>
            <label htmlFor="attendanceDate">Select Date</label>

            <input
              id="attendanceDate"
              type="date"
              value={selectedDate}
              onChange={(event) => setSelectedDate(event.target.value)}
            />

            <span>{formattedDate}</span>
          </div>
        </div>

        <div className={styles.machineNotice}>
          <div className={styles.machineIcon}>
            <span>✓</span>
          </div>

          <div>
            <h3>Biometric Attendance System</h3>
            <p>
              Facial recognition and fingerprint attendance. Machine integration
              is not connected yet.
            </p>

            <span className={styles.connectionStatus}>
              Awaiting machine connection
            </span>
          </div>
        </div>

        <div className={styles.stats}>
          <div className={styles.statCard}>
            <p>Total Employees</p>
            <h2>{employees.length}</h2>
          </div>

          <div className={styles.statCard}>
            <p>Present</p>
            <h2>{presentCount}</h2>
          </div>

          <div className={styles.statCard}>
            <p>Late Arrivals</p>
            <h2>{lateCount}</h2>
          </div>

          <div className={styles.statCard}>
            <p>No Attendance Record</p>
            <h2>{noRecordCount}</h2>
          </div>
        </div>

        <div className={styles.monthlySection}>
          <div className={styles.monthlyHeading}>
            <div>
              <h2>Monthly Attendance Summary</h2>
              <p>
                {monthStart.toLocaleDateString("en-NG", {
                  month: "long",
                  year: "numeric",
                })}{" "}
                attendance overview
              </p>
            </div>
          </div>

          <div className={styles.stats}>
            <div className={styles.statCard}>
              <p>Working Days</p>
              <h2>{workingDates.length}</h2>
            </div>

            <div className={styles.statCard}>
              <p>Present Days</p>
              <h2>{monthlyPresentCount}</h2>
            </div>

            <div className={styles.statCard}>
              <p>Late Arrivals</p>
              <h2>{monthlyLateCount}</h2>
            </div>

            <div className={styles.statCard}>
              <p>Missing Records</p>
              <h2>{monthlyMissingCount}</h2>
            </div>
          </div>
        </div>

        <div className={styles.tableCard}>
          <div className={styles.tableHeading}>
            <div>
              <h2>Department Attendance</h2>
              <p>Attendance breakdown by department for {formattedDate}.</p>
            </div>
          </div>

          {departmentAttendance.length === 0 ? (
            <div className={styles.emptyState}>
              <h3>No department data available</h3>
              <p>Add employees to see department attendance.</p>
            </div>
          ) : (
            <div className={styles.tableWrapper}>
              <table>
                <thead>
                  <tr>
                    <th>Department</th>
                    <th>Total Employees</th>
                    <th>Present</th>
                    <th>Late</th>
                    <th>No Record</th>
                  </tr>
                </thead>

                <tbody>
                  {departmentAttendance.map((item) => (
                    <tr key={item.department}>
                      <td>
                        <strong>{item.department}</strong>
                      </td>
                      <td>{item.total}</td>
                      <td>{item.present}</td>
                      <td>{item.late}</td>
                      <td>{item.noRecord}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className={styles.tableCard}>
          <div className={styles.tableHeading}>
            <div>
              <h2>Monthly Employee Attendance Report</h2>
              <p>
                Individual attendance performance for{" "}
                {monthStart.toLocaleDateString("en-NG", {
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>

          {monthlyEmployeeAttendance.length === 0 ? (
            <div className={styles.emptyState}>
              <h3>No employee records available</h3>
              <p>Add employees to view monthly attendance.</p>
            </div>
          ) : (
            <div className={styles.tableWrapper}>
              <table>
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Department</th>
                    <th>Present Days</th>
                    <th>Late Arrivals</th>
                    <th>Missing Records</th>
                    <th>Attendance Rate</th>
                  </tr>
                </thead>

                <tbody>
                  {monthlyEmployeeAttendance.map((employee) => (
                    <tr key={employee.id}>
                      <td>
                        <strong>{employee.name}</strong>
                      </td>
                      <td>{employee.department}</td>
                      <td>{employee.present}</td>
                      <td>{employee.late}</td>
                      <td>{employee.missing}</td>
                      <td>
                        <span
                          className={
                            employee.attendanceRate >= 90
                              ? styles.excellent
                              : employee.attendanceRate >= 75
                                ? styles.good
                                : styles.needsAttention
                          }
                        >
                          {employee.attendanceRate}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className={styles.tableCard}>
          <div className={styles.tableHeading}>
            <div>
              <h2>Daily Attendance Records</h2>
              <p>Attendance records for {formattedDate}.</p>
            </div>

            <div className={styles.tableFilters}>
              <input
                type="text"
                placeholder="Search employee or department..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
              >
                <option value="All">All Statuses</option>
                <option value="Present">Present</option>
                <option value="Late">Late</option>
                <option value="No Record">No Record</option>
              </select>
            </div>
          </div>

          {employees.length === 0 ? (
            <div className={styles.emptyState}>
              <h3>No employees found</h3>
              <p>Add employees to view attendance records.</p>
            </div>
          ) : filteredEmployees.length === 0 ? (
            <div className={styles.emptyState}>
              <h3>No matching attendance records</h3>
              <p>Try another search term or select a different status.</p>
            </div>
          ) : (
            <div className={styles.tableWrapper}>
              <table>
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Department</th>
                    <th>Check In</th>
                    <th>Check Out</th>
                    <th>Attendance Status</th>
                    <th>Source</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredEmployees.map((employee) => {
                    const record = todayAttendance.find(
                      (item) => item.employeeId === employee.id,
                    );

                    return (
                      <tr key={employee.id}>
                        <td>
                          <div className={styles.employee}>
                            <div className={styles.avatar}>
                              {employee.name.charAt(0).toUpperCase()}
                            </div>

                            <div>
                              <strong>{employee.name}</strong>
                              <span>{employee.email}</span>
                            </div>
                          </div>
                        </td>

                        <td>{employee.department}</td>
                        <td>{record?.checkIn || "—"}</td>
                        <td>{record?.checkOut || "—"}</td>

                        <td>
                          <span
                            className={
                              record?.status === "Present"
                                ? styles.present
                                : record?.status === "Late"
                                  ? styles.late
                                  : styles.notMarked
                            }
                          >
                            {record?.status || "No Record"}
                          </span>
                        </td>

                        <td>{record?.source || "Not Connected"}</td>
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

export default Attendance;
