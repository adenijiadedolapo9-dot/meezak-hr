import { useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import { useLeave } from "../context/LeaveContext";
import { useEmployees } from "../context/EmployeesContext";
import { usePublicHolidays } from "../context/PublicHolidaysContext";
import styles from "./LeaveCalendar.module.css";

const weekDays = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatDate(dateString) {
  if (!dateString) return "Not available";

  return new Date(`${dateString}T00:00:00`).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function LeaveCalendar() {
  const { leaves } = useLeave();
  const { employees } = useEmployees();
  const { publicHolidays } = usePublicHolidays();

  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedLeave, setSelectedLeave] = useState(null);

  const [employeeFilter, setEmployeeFilter] = useState("All");
  const [leaveTypeFilter, setLeaveTypeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const firstDayOfMonth = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    1,
  );

  const lastDayOfMonth = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth() + 1,
    0,
  );

  const startDay = (firstDayOfMonth.getDay() + 6) % 7;

  const calendarStart = new Date(firstDayOfMonth);
  calendarStart.setDate(firstDayOfMonth.getDate() - startDay);

  const calendarDays = [];

  for (let i = 0; i < 42; i++) {
    const day = new Date(calendarStart);
    day.setDate(calendarStart.getDate() + i);
    calendarDays.push(day);
  }

  const leaveTypes = [...new Set(leaves.map((leave) => leave.leaveType))];

  const filteredLeaves = leaves.filter((leave) => {
    const employeeMatch =
      employeeFilter === "All" || String(leave.employeeId) === employeeFilter;

    const typeMatch =
      leaveTypeFilter === "All" || leave.leaveType === leaveTypeFilter;

    const statusMatch = statusFilter === "All" || leave.status === statusFilter;

    return employeeMatch && typeMatch && statusMatch;
  });

  const monthLeaves = filteredLeaves.filter((leave) => {
    return (
      leave.startDate <= toDateKey(lastDayOfMonth) &&
      leave.endDate >= toDateKey(firstDayOfMonth)
    );
  });

  const approvedLeaves = monthLeaves.filter(
    (leave) => leave.status === "Approved",
  ).length;

  const pendingLeaves = monthLeaves.filter(
    (leave) => leave.status === "Pending",
  ).length;

  function getLeavesForDate(date) {
    const dateKey = toDateKey(date);

    return filteredLeaves.filter(
      (leave) => leave.startDate <= dateKey && leave.endDate >= dateKey,
    );
  }

  function getHolidaysForDate(date) {
    const dateKey = toDateKey(date);

    return publicHolidays.filter((holiday) => holiday.date === dateKey);
  }

  function changeMonth(amount) {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + amount, 1),
    );
  }

  function resetFilters() {
    setEmployeeFilter("All");
    setLeaveTypeFilter("All");
    setStatusFilter("All");
  }

  const isFilterActive =
    employeeFilter !== "All" ||
    leaveTypeFilter !== "All" ||
    statusFilter !== "All";

  return (
    <DashboardLayout>
      <div className={styles.calendarPage}>
        <div className={styles.heading}>
          <div>
            <h1>Leave Calendar</h1>
            <p>View and manage employee leave schedules.</p>
          </div>
        </div>

        <div className={styles.summaryCards}>
          <div className={styles.summaryCard}>
            <span>Total Leave Requests</span>
            <h2>{monthLeaves.length}</h2>
          </div>

          <div className={styles.summaryCard}>
            <span>Approved Leaves</span>
            <h2>{approvedLeaves}</h2>
          </div>

          <div className={styles.summaryCard}>
            <span>Pending Leaves</span>
            <h2>{pendingLeaves}</h2>
          </div>
        </div>

        <div className={styles.filters}>
          <div className={styles.filterGroup}>
            <label htmlFor="employeeFilter">Employee</label>
            <select
              id="employeeFilter"
              value={employeeFilter}
              onChange={(event) => setEmployeeFilter(event.target.value)}
            >
              <option value="All">All Employees</option>

              {employees.map((employee) => (
                <option key={employee.id} value={String(employee.id)}>
                  {employee.name}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.filterGroup}>
            <label htmlFor="leaveTypeFilter">Leave Type</label>
            <select
              id="leaveTypeFilter"
              value={leaveTypeFilter}
              onChange={(event) => setLeaveTypeFilter(event.target.value)}
            >
              <option value="All">All Leave Types</option>

              {leaveTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.filterGroup}>
            <label htmlFor="statusFilter">Status</label>
            <select
              id="statusFilter"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>

        <div className={styles.filterActions}>
          <p>
            Showing {filteredLeaves.length} of {leaves.length} leave requests
          </p>

          {isFilterActive && (
            <button
              type="button"
              className={styles.resetButton}
              onClick={resetFilters}
            >
              Reset Filters
            </button>
          )}
        </div>

        <div className={styles.calendarContainer}>
          <div className={styles.calendarToolbar}>
            <h2>
              {currentDate.toLocaleDateString("en-NG", {
                month: "long",
                year: "numeric",
              })}
            </h2>

            <div className={styles.calendarControls}>
              <button type="button" onClick={() => changeMonth(-1)}>
                Previous
              </button>

              <button type="button" onClick={() => setCurrentDate(new Date())}>
                Today
              </button>

              <button type="button" onClick={() => changeMonth(1)}>
                Next
              </button>
            </div>
          </div>

          <div className={styles.legend}>
            <span>
              <i className={styles.approvedDot}></i>
              Approved
            </span>

            <span>
              <i className={styles.pendingDot}></i>
              Pending
            </span>

            <span>
              <i className={styles.rejectedDot}></i>
              Rejected
            </span>

            <span>
              <i className={styles.holidayDot}></i>
              Public Holiday
            </span>
          </div>

          <div className={styles.calendarGrid}>
            {weekDays.map((day) => (
              <div key={day} className={styles.weekDay}>
                {day}
              </div>
            ))}

            {calendarDays.map((date) => {
              const dateKey = toDateKey(date);
              const dayLeaves = getLeavesForDate(date);
              const activeDayLeaves = dayLeaves.filter(
                (leave) =>
                  leave.status === "Approved" || leave.status === "Pending",
              );

              const hasOverlappingLeave = activeDayLeaves.length > 1;
              const dayHolidays = getHolidaysForDate(date);

              const isCurrentMonth = date.getMonth() === currentDate.getMonth();

              const isToday = dateKey === toDateKey(new Date());

              return (
                <div
                  key={dateKey}
                  className={`${styles.calendarDay} ${
                    !isCurrentMonth ? styles.otherMonth : ""
                  } ${isToday ? styles.today : ""}`}
                >
                  <span className={styles.dateNumber}>{date.getDate()}</span>

                  {hasOverlappingLeave && (
                    <div className={styles.overlapWarning}>
                      {activeDayLeaves.length} employees away
                    </div>
                  )}
                  {dayHolidays.map((holiday) => (
                    <div
                      key={holiday.id || holiday.date}
                      className={styles.holidayItem}
                      title={holiday.name}
                    >
                      {holiday.name}
                    </div>
                  ))}

                  <div className={styles.dayLeaves}>
                    {dayLeaves.map((leave) => (
                      <button
                        type="button"
                        key={leave.id}
                        className={`${styles.leaveItem} ${
                          leave.status === "Approved"
                            ? styles.approved
                            : leave.status === "Rejected"
                              ? styles.rejected
                              : styles.pending
                        }`}
                        onClick={() => setSelectedLeave(leave)}
                        title={`${leave.employeeName} - ${leave.leaveType}`}
                      >
                        {leave.employeeName} - {leave.leaveType}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {filteredLeaves.length === 0 && (
            <div className={styles.noResults}>
              No leave requests match your selected filters.
            </div>
          )}
        </div>

        {selectedLeave && (
          <div
            className={styles.modalOverlay}
            onClick={() => setSelectedLeave(null)}
          >
            <div
              className={styles.detailsModal}
              onClick={(event) => event.stopPropagation()}
            >
              <div className={styles.modalHeader}>
                <h2>Leave Details</h2>

                <button
                  type="button"
                  className={styles.closeButton}
                  onClick={() => setSelectedLeave(null)}
                  aria-label="Close leave details"
                >
                  &times;
                </button>
              </div>

              <div className={styles.detailsContent}>
                <div className={styles.detailItem}>
                  <span>Employee</span>
                  <strong>{selectedLeave.employeeName}</strong>
                </div>

                <div className={styles.detailItem}>
                  <span>Leave Type</span>
                  <strong>{selectedLeave.leaveType}</strong>
                </div>

                <div className={styles.detailItem}>
                  <span>Start Date</span>
                  <strong>{formatDate(selectedLeave.startDate)}</strong>
                </div>

                <div className={styles.detailItem}>
                  <span>End Date</span>
                  <strong>{formatDate(selectedLeave.endDate)}</strong>
                </div>

                <div className={styles.detailItem}>
                  <span>Applied Date</span>
                  <strong>{formatDate(selectedLeave.appliedDate)}</strong>
                </div>

                <div className={styles.detailItem}>
                  <span>Status</span>
                  <strong
                    className={
                      selectedLeave.status === "Approved"
                        ? styles.statusApproved
                        : selectedLeave.status === "Rejected"
                          ? styles.statusRejected
                          : styles.statusPending
                    }
                  >
                    {selectedLeave.status}
                  </strong>
                </div>

                <div className={styles.reasonSection}>
                  <span>Reason</span>
                  <p>{selectedLeave.reason || "No reason provided."}</p>
                </div>
              </div>

              <button
                type="button"
                className={styles.doneButton}
                onClick={() => setSelectedLeave(null)}
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default LeaveCalendar;
