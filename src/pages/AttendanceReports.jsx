import { useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

import DashboardLayout from "../layouts/DashboardLayout";
import { useEmployees } from "../context/EmployeesContext";
import { useAttendance } from "../context/AttendanceContext";
import { usePublicHolidays } from "../context/PublicHolidaysContext";
import styles from "./AttendanceReports.module.css";

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}

function csvCell(value) {
  let safeValue = String(value ?? "");

  if (/^[=+\-@]/.test(safeValue)) {
    safeValue = `'${safeValue}`;
  }

  return `"${safeValue.replace(/"/g, '""')}"`;
}

function AttendanceReports() {
  const { employees } = useEmployees();
  const { attendance } = useAttendance();
  const { publicHolidays } = usePublicHolidays();

  const [selectedMonth, setSelectedMonth] = useState(() => {
    const date = new Date();

    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
      2,
      "0",
    )}`;
  });

  const [searchTerm, setSearchTerm] = useState("");

  const [year, month] = selectedMonth.split("-").map(Number);

  const monthStart = new Date(year, month - 1, 1);
  const monthEnd = new Date(year, month, 0);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const reportEndDate =
    monthStart > today
      ? new Date(year, month - 1, 0)
      : monthEnd > today
        ? today
        : monthEnd;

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

    const isHoliday = publicHolidays.some(
      (holiday) => holiday.date === dateKey,
    );

    if (!isWeekend && !isHoliday) {
      workingDates.push(dateKey);
    }
  }

  const monthlyRecords = attendance.filter(
    (record) =>
      workingDates.includes(record.date) &&
      employees.some((employee) => employee.id === record.employeeId),
  );

  const presentCount = monthlyRecords.filter(
    (record) => record.status === "Present",
  ).length;

  const lateCount = monthlyRecords.filter(
    (record) => record.status === "Late",
  ).length;

  const missingCount = Math.max(
    0,
    employees.length * workingDates.length - monthlyRecords.length,
  );

  const attendanceRate =
    employees.length * workingDates.length === 0
      ? 0
      : Math.round(
          (monthlyRecords.length / (employees.length * workingDates.length)) *
            100,
        );

  const employeeReports = employees.map((employee) => {
    const records = monthlyRecords.filter(
      (record) => record.employeeId === employee.id,
    );

    const present = records.filter(
      (record) => record.status === "Present",
    ).length;

    const late = records.filter((record) => record.status === "Late").length;

    const missing = Math.max(0, workingDates.length - records.length);

    const rate =
      workingDates.length === 0
        ? 0
        : Math.round(((present + late) / workingDates.length) * 100);

    return {
      id: employee.id,
      name: employee.name,
      department: employee.department,
      present,
      late,
      missing,
      rate,
    };
  });

  const departmentReports = [
    ...new Set(employees.map((employee) => employee.department)),
  ].map((department) => {
    const departmentEmployees = employeeReports.filter(
      (employee) => employee.department === department,
    );

    const totalPresent = departmentEmployees.reduce(
      (total, employee) => total + employee.present,
      0,
    );

    const totalLate = departmentEmployees.reduce(
      (total, employee) => total + employee.late,
      0,
    );

    const totalExpected = departmentEmployees.length * workingDates.length;

    return {
      department,
      employees: departmentEmployees.length,
      present: totalPresent,
      late: totalLate,
      rate:
        totalExpected === 0
          ? 0
          : Math.round(((totalPresent + totalLate) / totalExpected) * 100),
    };
  });

  const filteredEmployees = employeeReports.filter((employee) => {
    const search = searchTerm.toLowerCase().trim();

    return (
      employee.name.toLowerCase().includes(search) ||
      employee.department.toLowerCase().includes(search)
    );
  });

  const trendData = workingDates.map((dateKey) => {
    const dailyRecords = monthlyRecords.filter(
      (record) => record.date === dateKey,
    );

    const recordedEmployeeIds = new Set(
      dailyRecords.map((record) => record.employeeId),
    );

    return {
      date: Number(dateKey.split("-")[2]),
      present: dailyRecords.filter((record) => record.status === "Present")
        .length,
      late: dailyRecords.filter((record) => record.status === "Late").length,
      missing: Math.max(0, employees.length - recordedEmployeeIds.size),
    };
  });

  const formattedMonth = monthStart.toLocaleDateString("en-NG", {
    month: "long",
    year: "numeric",
  });

  // Export the report as an Excel-compatible CSV file.
  function handleExportExcel() {
    const rows = [
      ["MEEZAK HR - ATTENDANCE REPORT"],
      ["Report Month", formattedMonth],
      [],
      ["MONTHLY SUMMARY"],
      ["Working Days", workingDates.length],
      ["Present Days", presentCount],
      ["Late Arrivals", lateCount],
      ["Missing Records", missingCount],
      ["Attendance Rate", `${attendanceRate}%`],
      [],
      ["DEPARTMENT COMPARISON"],
      [
        "Department",
        "Employees",
        "Present Days",
        "Late Arrivals",
        "Attendance Rate",
      ],
      ...departmentReports.map((department) => [
        department.department,
        department.employees,
        department.present,
        department.late,
        `${department.rate}%`,
      ]),
      [],
      ["EMPLOYEE ATTENDANCE PERFORMANCE"],
      [
        "Employee",
        "Department",
        "Present",
        "Late",
        "Missing",
        "Attendance Rate",
      ],
      ...employeeReports.map((employee) => [
        employee.name,
        employee.department,
        employee.present,
        employee.late,
        employee.missing,
        `${employee.rate}%`,
      ]),
    ];

    const csvContent =
      "\uFEFF" + rows.map((row) => row.map(csvCell).join(",")).join("\r\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const downloadUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = downloadUrl;
    link.download = `Meezak-Attendance-Report-${selectedMonth}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(downloadUrl);
  }

  // Open a print-ready report that can be saved as PDF.
  function handleExportPDF() {
    const printWindow = window.open("", "_blank");

    if (!printWindow) {
      alert("Please allow pop-ups to export the PDF report.");
      return;
    }

    const departmentRows = departmentReports
      .map(
        (department) => `
          <tr>
            <td>${escapeHtml(department.department)}</td>
            <td>${department.employees}</td>
            <td>${department.present}</td>
            <td>${department.late}</td>
            <td>${department.rate}%</td>
          </tr>
        `,
      )
      .join("");

    const employeeRows = employeeReports
      .map(
        (employee) => `
          <tr>
            <td>${escapeHtml(employee.name)}</td>
            <td>${escapeHtml(employee.department)}</td>
            <td>${employee.present}</td>
            <td>${employee.late}</td>
            <td>${employee.missing}</td>
            <td>${employee.rate}%</td>
          </tr>
        `,
      )
      .join("");

    const reportHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Meezak Attendance Report - ${escapeHtml(formattedMonth)}</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              color: #202124;
              padding: 30px;
            }

            h1 {
              margin-bottom: 8px;
              font-size: 25px;
            }

            h2 {
              margin-top: 30px;
              font-size: 18px;
            }

            p {
              color: #666;
              font-size: 13px;
            }

            .summary {
              display: grid;
              grid-template-columns: repeat(3, 1fr);
              gap: 12px;
              margin: 25px 0;
            }

            .summary div {
              border: 1px solid #ddd;
              padding: 14px;
              border-radius: 7px;
            }

            .summary span {
              display: block;
              color: #666;
              font-size: 12px;
              margin-bottom: 8px;
            }

            .summary strong {
              font-size: 21px;
            }

            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 15px;
              font-size: 11px;
            }

            th, td {
              border: 1px solid #ddd;
              padding: 10px;
              text-align: left;
            }

            th {
              background: #f1f1f5;
            }

            .footer {
              margin-top: 30px;
              font-size: 11px;
              color: #777;
            }

            @media print {
              body {
                padding: 0;
              }

              tr {
                page-break-inside: avoid;
              }
            }
          </style>
        </head>

        <body>
          <h1>Meezak HR</h1>
          <p>Attendance Report - ${escapeHtml(formattedMonth)}</p>

          <div class="summary">
            <div>
              <span>Working Days</span>
              <strong>${workingDates.length}</strong>
            </div>

            <div>
              <span>Present Days</span>
              <strong>${presentCount}</strong>
            </div>

            <div>
              <span>Late Arrivals</span>
              <strong>${lateCount}</strong>
            </div>

            <div>
              <span>Missing Records</span>
              <strong>${missingCount}</strong>
            </div>

            <div>
              <span>Attendance Rate</span>
              <strong>${attendanceRate}%</strong>
            </div>
          </div>

          <h2>Department Comparison</h2>

          <table>
            <thead>
              <tr>
                <th>Department</th>
                <th>Employees</th>
                <th>Present Days</th>
                <th>Late Arrivals</th>
                <th>Attendance Rate</th>
              </tr>
            </thead>
            <tbody>
              ${departmentRows}
            </tbody>
          </table>

          <h2>Employee Attendance Performance</h2>

          <table>
            <thead>
              <tr>
                <th>Employee</th>
                <th>Department</th>
                <th>Present</th>
                <th>Late</th>
                <th>Missing</th>
                <th>Attendance Rate</th>
              </tr>
            </thead>
            <tbody>
              ${employeeRows}
            </tbody>
          </table>

          <p class="footer">
            Generated by Meezak HR. Missing records indicate attendance
            records not found in the selected reporting period; they are
            not confirmed absences.
          </p>
        </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(reportHtml);
    printWindow.document.close();

    printWindow.onload = () => {
      printWindow.focus();
      printWindow.print();
    };
  }

  return (
    <DashboardLayout>
      <section className={styles.reports}>
        <div className={styles.heading}>
          <div>
            <h1>Attendance Reports</h1>
            <p>Review monthly attendance performance across Meezak.</p>
          </div>

          <div className={styles.headingActions}>
            <div className={styles.monthPicker}>
              <label htmlFor="reportMonth">Report Month</label>
              <input
                id="reportMonth"
                type="month"
                value={selectedMonth}
                onChange={(event) => setSelectedMonth(event.target.value)}
              />
            </div>

            <div className={styles.exportActions}>
              <button
                type="button"
                className={styles.excelButton}
                onClick={handleExportExcel}
              >
                Export Excel
              </button>

              <button
                type="button"
                className={styles.pdfButton}
                onClick={handleExportPDF}
              >
                Export PDF
              </button>
            </div>
          </div>
        </div>

        <div className={styles.reportInfo}>
          <h2>{formattedMonth} Overview</h2>
          <p>
            Attendance summary based on recorded working days, excluding
            weekends and configured public holidays.
          </p>
        </div>

        <div className={styles.stats}>
          <div className={styles.statCard}>
            <p>Working Days</p>
            <h2>{workingDates.length}</h2>
          </div>

          <div className={styles.statCard}>
            <p>Present Days</p>
            <h2>{presentCount}</h2>
          </div>

          <div className={styles.statCard}>
            <p>Late Arrivals</p>
            <h2>{lateCount}</h2>
          </div>

          <div className={styles.statCard}>
            <p>Missing Records</p>
            <h2>{missingCount}</h2>
          </div>

          <div className={styles.statCard}>
            <p>Attendance Rate</p>
            <h2>{attendanceRate}%</h2>
          </div>
        </div>

        <div className={styles.chartCard}>
          <div className={styles.chartHeading}>
            <div>
              <h2>Monthly Attendance Trend</h2>
              <p>
                Daily comparison of present employees, late arrivals and missing
                records.
              </p>
            </div>
          </div>

          {trendData.length === 0 ? (
            <div className={styles.emptyState}>
              No working days available for this report month.
            </div>
          ) : (
            <div className={styles.chartWrapper}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={trendData}
                  margin={{
                    top: 10,
                    right: 20,
                    left: 0,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />

                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 12 }}
                    tickLine={false}
                    axisLine={false}
                    label={{
                      value: "Day of Month",
                      position: "insideBottom",
                      offset: -5,
                      fontSize: 12,
                    }}
                  />

                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 12 }}
                    tickLine={false}
                    axisLine={false}
                  />

                  <Tooltip labelFormatter={(value) => `Day ${value}`} />

                  <Legend verticalAlign="top" height={36} />

                  <Line
                    type="monotone"
                    dataKey="present"
                    name="Present"
                    stroke="#16834a"
                    strokeWidth={3}
                    dot={{ r: 3 }}
                    activeDot={{ r: 6 }}
                  />

                  <Line
                    type="monotone"
                    dataKey="late"
                    name="Late Arrivals"
                    stroke="#d99019"
                    strokeWidth={3}
                    dot={{ r: 3 }}
                    activeDot={{ r: 6 }}
                  />

                  <Line
                    type="monotone"
                    dataKey="missing"
                    name="Missing Records"
                    stroke="#d93025"
                    strokeWidth={3}
                    dot={{ r: 3 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className={styles.tableCard}>
          <div className={styles.tableHeading}>
            <div>
              <h2>Department Comparison</h2>
              <p>Monthly attendance performance by department.</p>
            </div>
          </div>

          {departmentReports.length === 0 ? (
            <div className={styles.emptyState}>
              No department data available.
            </div>
          ) : (
            <div className={styles.tableWrapper}>
              <table>
                <thead>
                  <tr>
                    <th>Department</th>
                    <th>Employees</th>
                    <th>Present Days</th>
                    <th>Late Arrivals</th>
                    <th>Attendance Rate</th>
                  </tr>
                </thead>

                <tbody>
                  {departmentReports.map((department) => (
                    <tr key={department.department}>
                      <td>
                        <strong>{department.department}</strong>
                      </td>
                      <td>{department.employees}</td>
                      <td>{department.present}</td>
                      <td>{department.late}</td>
                      <td>{department.rate}%</td>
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
              <h2>Employee Attendance Performance</h2>
              <p>Individual monthly attendance records.</p>
            </div>

            <input
              type="text"
              placeholder="Search employee or department..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          {filteredEmployees.length === 0 ? (
            <div className={styles.emptyState}>
              No matching employee records found.
            </div>
          ) : (
            <div className={styles.tableWrapper}>
              <table>
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Department</th>
                    <th>Present</th>
                    <th>Late</th>
                    <th>Missing</th>
                    <th>Attendance Rate</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredEmployees.map((employee) => (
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
                            employee.rate >= 90
                              ? styles.excellent
                              : employee.rate >= 75
                                ? styles.good
                                : styles.needsAttention
                          }
                        >
                          {employee.rate}%
                        </span>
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

export default AttendanceReports;
