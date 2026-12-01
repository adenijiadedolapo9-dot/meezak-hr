import { useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import { useLeave } from "../context/LeaveContext";
import { useEmployees } from "../context/EmployeesContext";
import { useLeavePolicy } from "../context/LeavePolicyContext";
import { usePublicHolidays } from "../context/PublicHolidaysContext";
import { formatDate } from "../utils/formatDate";
import leaveStyles from "./Leave.module.css";
import calendarStyles from "./LeaveCalendar.module.css";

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

function formatCalendarDate(dateString) {
  if (!dateString) return "Not available";

  return new Date(`${dateString}T00:00:00`).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function Leave() {
  const { leaves, setLeaves } = useLeave();
  const { employees } = useEmployees();
  const { policies } = useLeavePolicy();
  const { publicHolidays } = usePublicHolidays();

  const [activeTab, setActiveTab] = useState("requests");
  const [activeFilter, setActiveFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    leaveType: "Annual Leave",
    startDate: "",
    endDate: "",
    reason: "",
    medicalCertificate: null,
  });

  // Calendar state
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [employeeFilter, setEmployeeFilter] = useState("All");
  const [leaveTypeFilter, setLeaveTypeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const currentUserEmail = (localStorage.getItem("meezak-user-email") || "")
    .trim()
    .toLowerCase();

  const currentEmployee = employees.find(
    (employee) => employee.email?.trim().toLowerCase() === currentUserEmail,
  );

  const isHR = localStorage.getItem("meezak-user-role") === "HR Administrator";

  const currentYear = new Date().getFullYear();

  const annualLeaveAllowance = policies.annual.days;
  const sickLeaveAllowance = policies.sick.days;

  const publicHolidayDates = new Set(
    publicHolidays.map((holiday) => holiday.date),
  );

  function countWorkingDays(startDate, endDate) {
    if (!startDate || !endDate) return 0;

    const start = new Date(`${startDate}T12:00:00`);
    const end = new Date(`${endDate}T12:00:00`);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      end < start
    ) {
      return 0;
    }

    let totalDays = 0;
    const current = new Date(start);

    while (current <= end) {
      const day = current.getDay();
      const dateKey = toDateKey(current);

      const isWeekend = day === 0 || day === 6;
      const isPublicHoliday = publicHolidayDates.has(dateKey);

      if (!isWeekend && !isPublicHoliday) {
        totalDays++;
      }

      current.setDate(current.getDate() + 1);
    }

    return totalDays;
  }

  function getAnnualLeavePeriod(joinDate) {
    if (!joinDate) return null;

    const employmentDate = new Date(`${joinDate}T12:00:00`);

    if (Number.isNaN(employmentDate.getTime())) return null;

    const today = new Date();

    const anniversary = new Date(
      today.getFullYear(),
      employmentDate.getMonth(),
      employmentDate.getDate(),
      12,
    );

    const periodStart =
      today >= anniversary
        ? anniversary
        : new Date(
            today.getFullYear() - 1,
            employmentDate.getMonth(),
            employmentDate.getDate(),
            12,
          );

    const periodEnd = new Date(periodStart);
    periodEnd.setFullYear(periodEnd.getFullYear() + 1);
    periodEnd.setDate(periodEnd.getDate() - 1);

    return {
      start: toDateKey(periodStart),
      end: toDateKey(periodEnd),
    };
  }

  function hasCompletedService(joinDate, qualifyingMonths) {
    if (!joinDate) return false;

    const employmentDate = new Date(`${joinDate}T12:00:00`);

    if (Number.isNaN(employmentDate.getTime())) return false;

    const qualifyingDate = new Date(employmentDate);
    qualifyingDate.setMonth(qualifyingDate.getMonth() + qualifyingMonths);

    return new Date() >= qualifyingDate;
  }

  const annualLeavePeriod = currentEmployee
    ? getAnnualLeavePeriod(currentEmployee.joinDate)
    : null;

  const hasCompletedAnnualLeaveService =
    currentEmployee &&
    annualLeavePeriod &&
    hasCompletedService(
      currentEmployee.joinDate,
      policies.annual.qualifyingMonths,
    );

  function getAnnualLeaveUsed(employeeId) {
    if (!annualLeavePeriod) return 0;

    return leaves
      .filter(
        (leave) =>
          leave.employeeId === employeeId &&
          leave.leaveType === "Annual Leave" &&
          leave.status === "Approved",
      )
      .reduce((total, leave) => {
        const start =
          leave.startDate < annualLeavePeriod.start
            ? annualLeavePeriod.start
            : leave.startDate;

        const end =
          leave.endDate > annualLeavePeriod.end
            ? annualLeavePeriod.end
            : leave.endDate;

        return total + countWorkingDays(start, end);
      }, 0);
  }

  function getAnnualLeavePending(employeeId) {
    return leaves
      .filter(
        (leave) =>
          leave.employeeId === employeeId &&
          leave.leaveType === "Annual Leave" &&
          leave.status === "Pending",
      )
      .reduce(
        (total, leave) =>
          total + countWorkingDays(leave.startDate, leave.endDate),
        0,
      );
  }

  function getSickLeaveUsed(employeeId, year) {
    return leaves
      .filter(
        (leave) =>
          leave.employeeId === employeeId &&
          leave.leaveType === "Sick Leave" &&
          (leave.status === "Approved" || leave.status === "Pending"),
      )
      .reduce((total, leave) => {
        const start = new Date(`${leave.startDate}T12:00:00`);
        const end = new Date(`${leave.endDate}T12:00:00`);

        const yearStart = new Date(year, 0, 1, 12);
        const yearEnd = new Date(year, 11, 31, 12);

        const periodStart = start > yearStart ? start : yearStart;
        const periodEnd = end < yearEnd ? end : yearEnd;

        if (periodEnd < periodStart) return total;

        return (
          total + countWorkingDays(toDateKey(periodStart), toDateKey(periodEnd))
        );
      }, 0);
  }

  const annualLeaveUsed =
    currentEmployee && hasCompletedAnnualLeaveService
      ? getAnnualLeaveUsed(currentEmployee.id)
      : 0;

  const annualLeavePending = currentEmployee
    ? getAnnualLeavePending(currentEmployee.id)
    : 0;

  const annualLeaveRemaining = hasCompletedAnnualLeaveService
    ? Math.max(0, annualLeaveAllowance - annualLeaveUsed)
    : 0;

  const sickLeaveUsed = currentEmployee
    ? getSickLeaveUsed(currentEmployee.id, currentYear)
    : 0;

  const sickLeaveRemaining = Math.max(0, sickLeaveAllowance - sickLeaveUsed);

  const previewRequestedDays =
    formData.startDate && formData.endDate
      ? countWorkingDays(formData.startDate, formData.endDate)
      : 0;

  let previewLeaveBalance = null;

  if (currentEmployee && formData.leaveType === "Annual Leave") {
    if (hasCompletedAnnualLeaveService) {
      previewLeaveBalance = Math.max(
        0,
        annualLeaveAllowance - getAnnualLeaveUsed(currentEmployee.id),
      );
    }
  }

  if (
    currentEmployee &&
    formData.leaveType === "Sick Leave" &&
    formData.startDate
  ) {
    const selectedYear = Number(formData.startDate.slice(0, 4));

    previewLeaveBalance = Math.max(
      0,
      sickLeaveAllowance - getSickLeaveUsed(currentEmployee.id, selectedYear),
    );
  }

  const exceedsLeaveBalance =
    previewLeaveBalance !== null && previewRequestedDays > previewLeaveBalance;

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
      ...(name === "leaveType" && value !== "Sick Leave"
        ? { medicalCertificate: null }
        : {}),
    }));
  }

  function handleCertificateChange(event) {
    const file = event.target.files[0];

    if (!file) return;

    const allowedTypes = ["application/pdf", "image/jpeg", "image/png"];

    if (!allowedTypes.includes(file.type)) {
      alert("Please upload a PDF, JPG or PNG file.");
      event.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("The certificate must not exceed 2MB.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setFormData((previousData) => ({
        ...previousData,
        medicalCertificate: {
          name: file.name,
          type: file.type,
          size: file.size,
          dataUrl: reader.result,
        },
      }));
    };

    reader.onerror = () => {
      alert("Unable to read this file. Please try again.");
    };

    reader.readAsDataURL(file);
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!currentEmployee) {
      alert("No employee account matches your login email.");
      return;
    }

    if (formData.endDate < formData.startDate) {
      alert("The end date cannot be before the start date.");
      return;
    }

    const hasOverlappingLeave = leaves.some(
      (leave) =>
        leave.employeeId === currentEmployee.id &&
        leave.status !== "Rejected" &&
        formData.startDate <= leave.endDate &&
        formData.endDate >= leave.startDate,
    );

    if (hasOverlappingLeave) {
      alert(
        "You already have a pending or approved leave request covering some of these dates.",
      );
      return;
    }

    const requestedDays = countWorkingDays(
      formData.startDate,
      formData.endDate,
    );

    if (requestedDays === 0) {
      alert("Please select valid working days.");
      return;
    }

    if (formData.leaveType === "Annual Leave") {
      if (!hasCompletedAnnualLeaveService) {
        alert(
          "You must complete the qualifying service period before applying for annual leave.",
        );
        return;
      }

      if (
        formData.startDate < annualLeavePeriod.start ||
        formData.endDate > annualLeavePeriod.end
      ) {
        alert(
          `Your annual leave dates must fall within your current leave year: ${formatDate(annualLeavePeriod.start)} to ${formatDate(annualLeavePeriod.end)}.`,
        );
        return;
      }

      const remainingDays =
        annualLeaveAllowance - getAnnualLeaveUsed(currentEmployee.id);

      if (requestedDays > remainingDays) {
        alert(
          `You only have ${Math.max(0, remainingDays)} annual leave days remaining.`,
        );
        return;
      }
    }

    if (formData.leaveType === "Sick Leave") {
      if (
        policies.sick.requiresMedicalCertificate &&
        !formData.medicalCertificate
      ) {
        alert("Please upload your medical certificate.");
        return;
      }

      const year = Number(formData.startDate.slice(0, 4));
      const endYear = Number(formData.endDate.slice(0, 4));

      if (year !== endYear) {
        alert(
          "Please submit separate Sick Leave requests for different calendar years.",
        );
        return;
      }

      const remainingDays =
        sickLeaveAllowance - getSickLeaveUsed(currentEmployee.id, year);

      if (requestedDays > remainingDays) {
        alert(
          `You only have ${Math.max(0, remainingDays)} sick leave days remaining for ${year}.`,
        );
        return;
      }
    }

    const newLeave = {
      id: Date.now(),
      employeeId: currentEmployee.id,
      employeeName: currentEmployee.name,
      employeeEmail: currentEmployee.email,
      leaveType: formData.leaveType,
      startDate: formData.startDate,
      endDate: formData.endDate,
      reason: formData.reason.trim(),
      medicalCertificate: formData.medicalCertificate,
      certificateStatus:
        formData.leaveType === "Sick Leave" && formData.medicalCertificate
          ? "Pending Review"
          : "Not Required",
      status: "Pending",
      appliedDate: toDateKey(new Date()),
    };

    setLeaves((previousLeaves) => [newLeave, ...previousLeaves]);

    setFormData({
      leaveType: "Annual Leave",
      startDate: "",
      endDate: "",
      reason: "",
      medicalCertificate: null,
    });

    setShowForm(false);
  }

  function handleCertificateDecision(leaveId, newStatus) {
    if (!isHR) return;

    setLeaves((previousLeaves) =>
      previousLeaves.map((leave) =>
        leave.id === leaveId &&
        leave.leaveType === "Sick Leave" &&
        leave.status === "Pending"
          ? { ...leave, certificateStatus: newStatus }
          : leave,
      ),
    );
  }

  function handleLeaveDecision(leaveId, newStatus) {
    if (!isHR) return;

    const selected = leaves.find((leave) => leave.id === leaveId);

    if (
      newStatus === "Approved" &&
      selected?.leaveType === "Sick Leave" &&
      policies.sick.requiresMedicalCertificate &&
      selected.certificateStatus !== "Verified"
    ) {
      alert(
        "This Sick Leave request cannot be approved until HR verifies the medical certificate.",
      );
      return;
    }

    setLeaves((previousLeaves) =>
      previousLeaves.map((leave) =>
        leave.id === leaveId && leave.status === "Pending"
          ? { ...leave, status: newStatus }
          : leave,
      ),
    );
  }

  const visibleLeaves = isHR
    ? leaves
    : leaves.filter((leave) => leave.employeeId === currentEmployee?.id);

  const filteredLeaves =
    activeFilter === "All"
      ? visibleLeaves
      : visibleLeaves.filter((leave) => leave.status === activeFilter);

  // Calendar calculations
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

  const calendarFilteredLeaves = leaves.filter((leave) => {
    const employeeMatch =
      employeeFilter === "All" || String(leave.employeeId) === employeeFilter;

    const typeMatch =
      leaveTypeFilter === "All" || leave.leaveType === leaveTypeFilter;

    const statusMatch = statusFilter === "All" || leave.status === statusFilter;

    return employeeMatch && typeMatch && statusMatch;
  });

  const monthLeaves = calendarFilteredLeaves.filter(
    (leave) =>
      leave.startDate <= toDateKey(lastDayOfMonth) &&
      leave.endDate >= toDateKey(firstDayOfMonth),
  );

  const approvedLeaves = monthLeaves.filter(
    (leave) => leave.status === "Approved",
  ).length;

  const pendingLeaves = monthLeaves.filter(
    (leave) => leave.status === "Pending",
  ).length;

  function getLeavesForDate(date) {
    const dateKey = toDateKey(date);

    return calendarFilteredLeaves.filter(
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

  function resetCalendarFilters() {
    setEmployeeFilter("All");
    setLeaveTypeFilter("All");
    setStatusFilter("All");
  }

  const isCalendarFilterActive =
    employeeFilter !== "All" ||
    leaveTypeFilter !== "All" ||
    statusFilter !== "All";

  return (
    <DashboardLayout>
      <section className={leaveStyles.leavePage}>
        <div className={leaveStyles.heading}>
          <div>
            <h1>Leave Management</h1>
            <p>Manage employee leave requests and view leave schedules.</p>
          </div>
        </div>

        <div className={leaveStyles.leaveHeader}>
          <div>
            <button
              type="button"
              className={
                activeTab === "requests"
                  ? leaveStyles.approveButton
                  : leaveStyles.rejectButton
              }
              onClick={() => setActiveTab("requests")}
            >
              Leave Requests
            </button>

            <button
              type="button"
              className={
                activeTab === "calendar"
                  ? leaveStyles.approveButton
                  : leaveStyles.rejectButton
              }
              onClick={() => setActiveTab("calendar")}
              style={{ marginLeft: "10px" }}
            >
              Leave Calendar
            </button>
          </div>
        </div>

        {activeTab === "requests" && (
          <>
            {!isHR && (
              <>
                <div className={leaveStyles.heading}>
                  <div>
                    <h2>My Leave</h2>
                    <p>View your leave balances and applications.</p>
                  </div>

                  <button
                    type="button"
                    className={leaveStyles.applyButton}
                    onClick={() => setShowForm(!showForm)}
                  >
                    {showForm ? "Close Form" : "Apply for Leave"}
                  </button>
                </div>

                {currentEmployee && (
                  <div className={leaveStyles.statsGrid}>
                    <div className={leaveStyles.statCard}>
                      <span>Annual Leave Allowance</span>
                      <h2>
                        {hasCompletedAnnualLeaveService
                          ? `${annualLeaveAllowance} Days`
                          : "Not Yet Eligible"}
                      </h2>
                    </div>

                    <div className={leaveStyles.statCard}>
                      <span>Annual Leave Used</span>
                      <h2>{annualLeaveUsed} Days</h2>
                    </div>

                    <div className={leaveStyles.statCard}>
                      <span>Annual Leave Pending</span>
                      <h2>{annualLeavePending} Days</h2>
                    </div>

                    <div className={leaveStyles.statCard}>
                      <span>Annual Leave Remaining</span>
                      <h2>{annualLeaveRemaining} Days</h2>
                    </div>

                    <div className={leaveStyles.statCard}>
                      <span>Sick Leave Remaining</span>
                      <h2>{sickLeaveRemaining} Days</h2>
                    </div>
                  </div>
                )}
              </>
            )}

            {isHR && (
              <div className={leaveStyles.heading}>
                <div>
                  <h2>Employee Leave Requests</h2>
                  <p>Review and manage employee applications.</p>
                </div>
              </div>
            )}

            {showForm && !isHR && (
              <form className={leaveStyles.leaveForm} onSubmit={handleSubmit}>
                <h2>New Leave Request</h2>

                <label>Employee Name</label>
                <input
                  type="text"
                  value={
                    currentEmployee?.name || "No matching employee account"
                  }
                  readOnly
                />

                <label>Leave Type</label>
                <select
                  name="leaveType"
                  value={formData.leaveType}
                  onChange={handleChange}
                  required
                >
                  {policies.annual.enabled && (
                    <option value="Annual Leave">Annual Leave</option>
                  )}
                  {policies.sick.enabled && (
                    <option value="Sick Leave">Sick Leave</option>
                  )}
                  {policies.casual.enabled && (
                    <option value="Casual Leave">Casual Leave</option>
                  )}
                  {policies.maternity.enabled && (
                    <option value="Maternity Leave">Maternity Leave</option>
                  )}
                  {policies.paternity.enabled && (
                    <option value="Paternity Leave">Paternity Leave</option>
                  )}
                  {policies.unpaid.enabled && (
                    <option value="Unpaid Leave">Unpaid Leave</option>
                  )}
                </select>

                {formData.leaveType === "Sick Leave" &&
                  policies.sick.requiresMedicalCertificate && (
                    <>
                      <label>Medical Certificate</label>
                      <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                        onChange={handleCertificateChange}
                        required
                      />
                      <small>
                        Accepted formats: PDF, JPG and PNG. Maximum size: 2MB.
                      </small>

                      {formData.medicalCertificate && (
                        <div className={leaveStyles.statCard}>
                          <strong>{formData.medicalCertificate.name}</strong>
                          <p>
                            {(formData.medicalCertificate.size / 1024).toFixed(
                              1,
                            )}{" "}
                            KB
                          </p>
                          <a
                            href={formData.medicalCertificate.dataUrl}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Preview Certificate
                          </a>
                        </div>
                      )}
                    </>
                  )}

                <label>Start Date</label>
                <input
                  type="date"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleChange}
                  required
                />

                <label>End Date</label>
                <input
                  type="date"
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleChange}
                  min={formData.startDate || undefined}
                  required
                />

                {formData.startDate && formData.endDate && (
                  <div className={leaveStyles.daysPreview}>
                    <div>
                      <span>Days Requested</span>
                      <strong>{previewRequestedDays} Working Days</strong>
                    </div>

                    {previewLeaveBalance !== null && (
                      <div>
                        <span>Available Balance</span>
                        <strong>{previewLeaveBalance} Days</strong>
                      </div>
                    )}
                  </div>
                )}

                {previewRequestedDays > 0 && exceedsLeaveBalance && (
                  <div className={leaveStyles.balanceWarning}>
                    <strong>Insufficient Leave Balance</strong>
                    <p>
                      You have only {previewLeaveBalance} days available, but
                      you are requesting {previewRequestedDays} working days.
                    </p>
                  </div>
                )}

                <label>Reason</label>
                <textarea
                  name="reason"
                  placeholder="Explain why you need leave"
                  value={formData.reason}
                  onChange={handleChange}
                  required
                />

                <button
                  type="submit"
                  className={leaveStyles.applyButton}
                  disabled={!currentEmployee}
                >
                  Submit Request
                </button>
              </form>
            )}

            <div className={leaveStyles.statsGrid}>
              <div className={leaveStyles.statCard}>
                <span>Total Requests</span>
                <h2>{visibleLeaves.length}</h2>
              </div>

              <div className={leaveStyles.statCard}>
                <span>Pending</span>
                <h2>
                  {
                    visibleLeaves.filter((leave) => leave.status === "Pending")
                      .length
                  }
                </h2>
              </div>

              <div className={leaveStyles.statCard}>
                <span>Approved</span>
                <h2>
                  {
                    visibleLeaves.filter((leave) => leave.status === "Approved")
                      .length
                  }
                </h2>
              </div>

              <div className={leaveStyles.statCard}>
                <span>Rejected</span>
                <h2>
                  {
                    visibleLeaves.filter((leave) => leave.status === "Rejected")
                      .length
                  }
                </h2>
              </div>
            </div>

            <div className={leaveStyles.leaveContainer}>
              <div className={leaveStyles.leaveHeader}>
                <h2>Leave Requests</h2>

                <select
                  value={activeFilter}
                  onChange={(event) => setActiveFilter(event.target.value)}
                >
                  <option value="All">All Requests</option>
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              <div className={leaveStyles.tableWrapper}>
                <table>
                  <thead>
                    <tr>
                      {isHR && <th>Employee</th>}
                      <th>Leave Type</th>
                      <th>Start Date</th>
                      <th>End Date</th>
                      <th>Days Requested</th>
                      <th>Reason</th>
                      <th>Certificate</th>
                      <th>Status</th>
                      {isHR && <th>Actions</th>}
                    </tr>
                  </thead>

                  <tbody>
                    {filteredLeaves.map((leave) => (
                      <tr key={leave.id}>
                        {isHR && <td>{leave.employeeName}</td>}
                        <td>{leave.leaveType}</td>
                        <td>{formatDate(leave.startDate)}</td>
                        <td>{formatDate(leave.endDate)}</td>
                        <td>
                          {countWorkingDays(leave.startDate, leave.endDate)}{" "}
                          Days
                        </td>
                        <td>{leave.reason}</td>

                        <td>
                          {leave.medicalCertificate ? (
                            <div>
                              <a
                                href={leave.medicalCertificate.dataUrl}
                                target="_blank"
                                rel="noreferrer"
                              >
                                View Document
                              </a>

                              <p>
                                {leave.certificateStatus || "Pending Review"}
                              </p>

                              {isHR &&
                                leave.certificateStatus !== "Verified" &&
                                leave.certificateStatus !== "Rejected" &&
                                leave.status === "Pending" && (
                                  <div className={leaveStyles.actionButtons}>
                                    <button
                                      type="button"
                                      className={leaveStyles.approveButton}
                                      onClick={() =>
                                        handleCertificateDecision(
                                          leave.id,
                                          "Verified",
                                        )
                                      }
                                    >
                                      Verify
                                    </button>

                                    <button
                                      type="button"
                                      className={leaveStyles.rejectButton}
                                      onClick={() =>
                                        handleCertificateDecision(
                                          leave.id,
                                          "Rejected",
                                        )
                                      }
                                    >
                                      Reject
                                    </button>
                                  </div>
                                )}
                            </div>
                          ) : (
                            <span>
                              {leave.leaveType === "Sick Leave"
                                ? "No certificate"
                                : "Not required"}
                            </span>
                          )}
                        </td>

                        <td>
                          <span
                            className={`${leaveStyles.status} ${
                              leaveStyles[leave.status.toLowerCase()]
                            }`}
                          >
                            {leave.status}
                          </span>
                        </td>

                        {isHR && (
                          <td>
                            {leave.status === "Pending" ? (
                              <div className={leaveStyles.actionButtons}>
                                <button
                                  type="button"
                                  className={leaveStyles.approveButton}
                                  onClick={() =>
                                    handleLeaveDecision(leave.id, "Approved")
                                  }
                                >
                                  Approve
                                </button>

                                <button
                                  type="button"
                                  className={leaveStyles.rejectButton}
                                  onClick={() =>
                                    handleLeaveDecision(leave.id, "Rejected")
                                  }
                                >
                                  Reject
                                </button>
                              </div>
                            ) : (
                              <span className={leaveStyles.completedAction}>
                                Completed
                              </span>
                            )}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>

                {filteredLeaves.length === 0 && (
                  <p className={leaveStyles.emptyState}>
                    No leave requests found.
                  </p>
                )}
              </div>
            </div>
          </>
        )}

        {activeTab === "calendar" && (
          <div className={calendarStyles.calendarPage}>
            <div className={calendarStyles.heading}>
              <div>
                <h2>Leave Calendar</h2>
                <p>View employee leave schedules and public holidays.</p>
              </div>
            </div>

            <div className={calendarStyles.summaryCards}>
              <div className={calendarStyles.summaryCard}>
                <span>Total Leave Requests</span>
                <h2>{monthLeaves.length}</h2>
              </div>

              <div className={calendarStyles.summaryCard}>
                <span>Approved Leaves</span>
                <h2>{approvedLeaves}</h2>
              </div>

              <div className={calendarStyles.summaryCard}>
                <span>Pending Leaves</span>
                <h2>{pendingLeaves}</h2>
              </div>
            </div>

            <div className={calendarStyles.filters}>
              <div className={calendarStyles.filterGroup}>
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

              <div className={calendarStyles.filterGroup}>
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

              <div className={calendarStyles.filterGroup}>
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

            <div className={calendarStyles.filterActions}>
              <p>
                Showing {calendarFilteredLeaves.length} of {leaves.length} leave
                requests
              </p>

              {isCalendarFilterActive && (
                <button
                  type="button"
                  className={calendarStyles.resetButton}
                  onClick={resetCalendarFilters}
                >
                  Reset Filters
                </button>
              )}
            </div>

            <div className={calendarStyles.calendarContainer}>
              <div className={calendarStyles.calendarToolbar}>
                <h2>
                  {currentDate.toLocaleDateString("en-NG", {
                    month: "long",
                    year: "numeric",
                  })}
                </h2>

                <div className={calendarStyles.calendarControls}>
                  <button type="button" onClick={() => changeMonth(-1)}>
                    Previous
                  </button>

                  <button
                    type="button"
                    onClick={() => setCurrentDate(new Date())}
                  >
                    Today
                  </button>

                  <button type="button" onClick={() => changeMonth(1)}>
                    Next
                  </button>
                </div>
              </div>

              <div className={calendarStyles.legend}>
                <span>
                  <i className={calendarStyles.approvedDot}></i>
                  Approved
                </span>
                <span>
                  <i className={calendarStyles.pendingDot}></i>
                  Pending
                </span>
                <span>
                  <i className={calendarStyles.rejectedDot}></i>
                  Rejected
                </span>
                <span>
                  <i className={calendarStyles.holidayDot}></i>
                  Public Holiday
                </span>
              </div>

              <div className={calendarStyles.calendarGrid}>
                {weekDays.map((day) => (
                  <div key={day} className={calendarStyles.weekDay}>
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

                  const dayHolidays = getHolidaysForDate(date);

                  const isCurrentMonth =
                    date.getMonth() === currentDate.getMonth();

                  const isToday = dateKey === toDateKey(new Date());

                  return (
                    <div
                      key={dateKey}
                      className={`${calendarStyles.calendarDay} ${
                        !isCurrentMonth ? calendarStyles.otherMonth : ""
                      } ${isToday ? calendarStyles.today : ""}`}
                    >
                      <span className={calendarStyles.dateNumber}>
                        {date.getDate()}
                      </span>

                      {activeDayLeaves.length > 1 && (
                        <div className={calendarStyles.overlapWarning}>
                          {activeDayLeaves.length} employees away
                        </div>
                      )}

                      {dayHolidays.map((holiday) => (
                        <div
                          key={holiday.id || holiday.date}
                          className={calendarStyles.holidayItem}
                          title={holiday.name}
                        >
                          {holiday.name}
                        </div>
                      ))}

                      <div className={calendarStyles.dayLeaves}>
                        {dayLeaves.map((leave) => (
                          <button
                            type="button"
                            key={leave.id}
                            className={`${calendarStyles.leaveItem} ${
                              leave.status === "Approved"
                                ? calendarStyles.approved
                                : leave.status === "Rejected"
                                  ? calendarStyles.rejected
                                  : calendarStyles.pending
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

              {calendarFilteredLeaves.length === 0 && (
                <div className={calendarStyles.noResults}>
                  No leave requests match your selected filters.
                </div>
              )}
            </div>

            {selectedLeave && (
              <div
                className={calendarStyles.modalOverlay}
                onClick={() => setSelectedLeave(null)}
              >
                <div
                  className={calendarStyles.detailsModal}
                  onClick={(event) => event.stopPropagation()}
                >
                  <div className={calendarStyles.modalHeader}>
                    <h2>Leave Details</h2>
                    <button
                      type="button"
                      className={calendarStyles.closeButton}
                      onClick={() => setSelectedLeave(null)}
                      aria-label="Close leave details"
                    >
                      &times;
                    </button>
                  </div>

                  <div className={calendarStyles.detailsContent}>
                    <div className={calendarStyles.detailItem}>
                      <span>Employee</span>
                      <strong>{selectedLeave.employeeName}</strong>
                    </div>

                    <div className={calendarStyles.detailItem}>
                      <span>Leave Type</span>
                      <strong>{selectedLeave.leaveType}</strong>
                    </div>

                    <div className={calendarStyles.detailItem}>
                      <span>Start Date</span>
                      <strong>
                        {formatCalendarDate(selectedLeave.startDate)}
                      </strong>
                    </div>

                    <div className={calendarStyles.detailItem}>
                      <span>End Date</span>
                      <strong>
                        {formatCalendarDate(selectedLeave.endDate)}
                      </strong>
                    </div>

                    <div className={calendarStyles.detailItem}>
                      <span>Applied Date</span>
                      <strong>
                        {formatCalendarDate(selectedLeave.appliedDate)}
                      </strong>
                    </div>

                    <div className={calendarStyles.detailItem}>
                      <span>Status</span>
                      <strong
                        className={
                          selectedLeave.status === "Approved"
                            ? calendarStyles.statusApproved
                            : selectedLeave.status === "Rejected"
                              ? calendarStyles.statusRejected
                              : calendarStyles.statusPending
                        }
                      >
                        {selectedLeave.status}
                      </strong>
                    </div>

                    <div className={calendarStyles.reasonSection}>
                      <span>Reason</span>
                      <p>{selectedLeave.reason || "No reason provided."}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    className={calendarStyles.doneButton}
                    onClick={() => setSelectedLeave(null)}
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </DashboardLayout>
  );
}

export default Leave;
