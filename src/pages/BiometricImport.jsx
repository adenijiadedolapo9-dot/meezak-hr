import { useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import { useEmployees } from "../context/EmployeesContext";
import { useAttendance } from "../context/AttendanceContext";
import styles from "./BiometricImport.module.css";

function parseCSV(text) {
  const rows = [];
  let row = [];
  let value = "";
  let insideQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const next = text[i + 1];

    if (char === '"' && insideQuotes && next === '"') {
      value += '"';
      i++;
    } else if (char === '"') {
      insideQuotes = !insideQuotes;
    } else if (char === "," && !insideQuotes) {
      row.push(value.trim());
      value = "";
    } else if ((char === "\n" || char === "\r") && !insideQuotes) {
      if (char === "\r" && next === "\n") i++;

      row.push(value.trim());

      if (row.some((item) => item !== "")) {
        rows.push(row);
      }

      row = [];
      value = "";
    } else {
      value += char;
    }
  }

  row.push(value.trim());

  if (row.some((item) => item !== "")) {
    rows.push(row);
  }

  return rows;
}

function normalizeHeader(header) {
  return header
    .replace(/^\uFEFF/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function normalizeEmail(email) {
  return String(email || "")
    .trim()
    .toLowerCase();
}

function normalizeEmployeeId(id) {
  return String(id ?? "").trim();
}

function validDate(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }

  const [year, month, day] = date.split("-").map(Number);

  const parsed = new Date(year, month - 1, day);

  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

function validTime(time) {
  return /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(time);
}

function timeToMinutes(time) {
  const [hours, minutes] = time.split(":").map(Number);

  return hours * 60 + minutes;
}

function BiometricImport() {
  const { employees } = useEmployees();
  const { attendance, setAttendance } = useAttendance();

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewRecords, setPreviewRecords] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isImported, setIsImported] = useState(false);

  async function handleFileChange(event) {
    const file = event.target.files[0];

    setError("");
    setSuccess("");
    setSelectedFile(null);
    setPreviewRecords([]);
    setIsImported(false);

    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".csv")) {
      setError("Please select a CSV file.");
      event.target.value = "";
      return;
    }

    try {
      const text = await file.text();
      const rows = parseCSV(text);

      if (rows.length < 2) {
        throw new Error("The CSV file does not contain attendance records.");
      }

      const headers = rows[0].map(normalizeHeader);

      const requiredColumns = [
        "employeeid",
        "employeeemail",
        "attendancedate",
        "checkintime",
        "checkouttime",
        "status",
      ];

      const missingColumns = requiredColumns.filter(
        (column) => !headers.includes(column),
      );

      if (missingColumns.length > 0) {
        throw new Error(`Missing CSV columns: ${missingColumns.join(", ")}`);
      }

      const indexes = Object.fromEntries(
        requiredColumns.map((column) => [column, headers.indexOf(column)]),
      );

      const seenInFile = new Set();

      const records = rows.slice(1).map((row, index) => {
        const getValue = (column) => String(row[indexes[column]] || "").trim();

        const csvEmployeeId = normalizeEmployeeId(getValue("employeeid"));

        const email = normalizeEmail(getValue("employeeemail"));

        const date = getValue("attendancedate");
        const checkIn = getValue("checkintime");
        const checkOut = getValue("checkouttime");
        const status = getValue("status");

        const employee = employees.find((item) => {
          const savedId = normalizeEmployeeId(item.id);
          const savedEmail = normalizeEmail(item.email);

          return savedId === csvEmployeeId && savedEmail === email;
        });

        const issues = [];

        if (!csvEmployeeId || !/^\d+$/.test(csvEmployeeId)) {
          issues.push("Invalid employee ID");
        }

        if (!employee) {
          issues.push("Employee ID and email do not match");
        }

        if (!validDate(date)) {
          issues.push("Invalid date. Use YYYY-MM-DD");
        }

        if (!validTime(checkIn)) {
          issues.push("Invalid check-in time");
        }

        if (!validTime(checkOut)) {
          issues.push("Invalid check-out time");
        }

        if (
          validTime(checkIn) &&
          validTime(checkOut) &&
          timeToMinutes(checkOut) <= timeToMinutes(checkIn)
        ) {
          issues.push("Check-out must be after check-in");
        }

        if (!["Present", "Late"].includes(status)) {
          issues.push("Status must be Present or Late");
        }

        const employeeId = employee ? employee.id : csvEmployeeId;
        const key = `${employeeId}-${date}`;

        const existingRecord = attendance.some(
          (record) =>
            normalizeEmployeeId(record.employeeId) ===
              normalizeEmployeeId(employeeId) && record.date === date,
        );

        if (existingRecord) {
          issues.push("Attendance record already exists");
        }

        if (seenInFile.has(key)) {
          issues.push("Duplicate record inside this CSV");
        }

        seenInFile.add(key);

        return {
          id: `${file.name}-${index}`,
          employeeId,
          employeeName: employee?.name || "Unknown Employee",
          email,
          date,
          checkIn,
          checkOut,
          status,
          source: "Biometric Machine",
          issues,
          valid: issues.length === 0,
        };
      });

      setSelectedFile(file);
      setPreviewRecords(records);
    } catch (err) {
      setError(err.message || "Unable to read this CSV file.");
      event.target.value = "";
    }
  }

  const validRecords = previewRecords.filter((record) => record.valid);

  const invalidRecords = previewRecords.filter((record) => !record.valid);

  function handleImport() {
    if (validRecords.length === 0) {
      setError("There are no valid records available to import.");
      return;
    }

    const newRecords = validRecords.map((record) => ({
      employeeId: record.employeeId,
      date: record.date,
      checkIn: record.checkIn,
      checkOut: record.checkOut,
      status: record.status,
      source: "Biometric Machine",
    }));

    setAttendance((previousAttendance) => [
      ...previousAttendance,
      ...newRecords,
    ]);

    setSuccess(
      `${newRecords.length} attendance record(s) imported successfully.`,
    );

    setPreviewRecords([]);
    setSelectedFile(null);
    setIsImported(true);
  }

  return (
    <DashboardLayout>
      <div className={styles.page}>
        <div className={styles.heading}>
          <div>
            <h1>Biometric Attendance Import</h1>
            <p>
              Upload and review attendance records exported from your company's
              biometric machine.
            </p>
          </div>
        </div>

        <div className={styles.infoCard}>
          <div className={styles.infoIcon}>ⓘ</div>

          <div>
            <h3>Biometric Machine Integration</h3>

            <p>
              Meezak HR can import attendance records exported from facial
              recognition and fingerprint attendance systems. Direct machine
              integration is not connected yet.
            </p>

            <span className={styles.status}>Awaiting machine connection</span>
          </div>
        </div>

        <div className={styles.uploadCard}>
          <div className={styles.uploadIcon}>↑</div>

          <h2>Upload Attendance Records</h2>

          <p>Select a CSV file containing your biometric attendance records.</p>

          <label htmlFor="attendanceFile" className={styles.uploadButton}>
            Choose CSV File
          </label>

          <input
            id="attendanceFile"
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileChange}
            hidden
          />

          <span className={styles.fileHint}>Supported format: CSV</span>

          {selectedFile && (
            <div className={styles.selectedFile}>
              <span>✓</span>

              <div>
                <strong>{selectedFile.name}</strong>
                <p>{(selectedFile.size / 1024).toFixed(1)} KB</p>
              </div>
            </div>
          )}
        </div>

        {error && <p className={styles.error}>{error}</p>}

        {success && <p className={styles.success}>{success}</p>}

        {isImported && (
          <p className={styles.success}>
            Your attendance records are now available in Attendance and
            Attendance Reports.
          </p>
        )}

        {previewRecords.length > 0 && (
          <>
            <div className={styles.summary}>
              <div>
                <span>Total Records</span>
                <strong>{previewRecords.length}</strong>
              </div>

              <div>
                <span>Valid Records</span>
                <strong>{validRecords.length}</strong>
              </div>

              <div>
                <span>Invalid Records</span>
                <strong>{invalidRecords.length}</strong>
              </div>
            </div>

            <div className={styles.requirements}>
              <h3>Attendance Preview</h3>

              <p>
                Review all records before importing. Invalid and duplicate
                records will not be imported.
              </p>

              <div className={styles.tableWrapper}>
                <table>
                  <thead>
                    <tr>
                      <th>Employee</th>
                      <th>Date</th>
                      <th>Check In</th>
                      <th>Check Out</th>
                      <th>Status</th>
                      <th>Validation</th>
                    </tr>
                  </thead>

                  <tbody>
                    {previewRecords.map((record) => (
                      <tr key={record.id}>
                        <td>
                          <strong>{record.employeeName}</strong>
                          <span className={styles.email}>{record.email}</span>
                        </td>

                        <td>{record.date}</td>
                        <td>{record.checkIn}</td>
                        <td>{record.checkOut}</td>
                        <td>{record.status}</td>

                        <td>
                          {record.valid ? (
                            <span className={styles.valid}>Valid</span>
                          ) : (
                            <span className={styles.invalid}>
                              {record.issues.join(", ")}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className={styles.importActions}>
                <button
                  type="button"
                  className={styles.importButton}
                  onClick={handleImport}
                  disabled={validRecords.length === 0}
                >
                  Import {validRecords.length} Valid Records
                </button>
              </div>
            </div>
          </>
        )}

        <div className={styles.requirements}>
          <h3>Required CSV Columns</h3>

          <p>Your exported CSV file must contain these exact column names:</p>

          <div className={styles.columnList}>
            <span>Employee ID</span>
            <span>Employee Email</span>
            <span>Attendance Date</span>
            <span>Check-in Time</span>
            <span>Check-out Time</span>
            <span>Status</span>
          </div>

          <p className={styles.formatNote}>
            Date format: YYYY-MM-DD. Time format: HH:MM or HH:MM:SS. Status must
            be Present or Late.
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default BiometricImport;
