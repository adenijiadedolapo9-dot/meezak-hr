import { useMemo } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import { usePayroll } from "../context/PayrollContext";
import { useEmployees } from "../context/EmployeesContext";
import { formatCurrency } from "../utils/formatCurrency";
import styles from "./MyPayslips.module.css";

function MyPayslips() {
  const { salaryRecords } = usePayroll();
  const { employees } = useEmployees();

  const employeeId = localStorage.getItem("meezak-user-id");

  const currentEmployee = employees.find(
    (employee) => String(employee.id) === String(employeeId),
  );

  const myPayslips = useMemo(() => {
    if (!currentEmployee) return [];

    return salaryRecords
      .filter(
        (record) => String(record.employeeId) === String(currentEmployee.id),
      )
      .sort((a, b) => b.month.localeCompare(a.month));
  }, [salaryRecords, currentEmployee]);

  function formatMonth(month) {
    if (!month) return "";

    return new Date(`${month}-01T00:00:00`).toLocaleDateString("en-NG", {
      month: "long",
      year: "numeric",
    });
  }

  if (!currentEmployee) {
    return (
      <DashboardLayout>
        <section className={styles.payslips}>
          <div className={styles.emptyState}>
            <h2>Employee profile not found</h2>
            <p>
              We could not match your account to an employee record. Please
              contact HR for assistance.
            </p>
          </div>
        </section>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <section className={styles.payslips}>
        <div className={styles.heading}>
          <div>
            <h1>My Payslips</h1>
            <p>View your monthly salary records and payment information.</p>
          </div>
        </div>

        <div className={styles.employeeCard}>
          <div>
            <span>Employee Name</span>
            <h3>{currentEmployee.name}</h3>
          </div>

          <div>
            <span>Email Address</span>
            <h3>{currentEmployee.email}</h3>
          </div>

          <div>
            <span>Department</span>
            <h3>{currentEmployee.department || "Not assigned"}</h3>
          </div>
        </div>

        <div className={styles.recordsCard}>
          <div className={styles.recordsHeading}>
            <div>
              <h2>Salary History</h2>
              <p>Your available monthly payslips.</p>
            </div>

            <span>{myPayslips.length} Records</span>
          </div>

          {myPayslips.length === 0 ? (
            <div className={styles.emptyState}>
              <h3>No payslips available</h3>
              <p>
                Your salary records will appear here once HR creates your
                monthly payroll.
              </p>
            </div>
          ) : (
            <div className={styles.tableWrapper}>
              <table>
                <thead>
                  <tr>
                    <th>Payroll Month</th>
                    <th>Basic Salary</th>
                    <th>Allowances</th>
                    <th>Deductions</th>
                    <th>Net Salary</th>
                    <th>Payment Status</th>
                  </tr>
                </thead>

                <tbody>
                  {myPayslips.map((record) => {
                    const gross =
                      Number(record.basicSalary || 0) +
                      Number(record.allowances || 0);

                    const net = gross - Number(record.deductions || 0);
                    const isPaid = record.paymentStatus === "Paid";

                    return (
                      <tr key={record.id}>
                        <td>{formatMonth(record.month)}</td>
                        <td>{formatCurrency(record.basicSalary)}</td>
                        <td>{formatCurrency(record.allowances)}</td>
                        <td>{formatCurrency(record.deductions)}</td>

                        <td className={styles.netSalary}>
                          {formatCurrency(net)}
                        </td>

                        <td>
                          <span
                            className={`${styles.paymentStatus} ${
                              isPaid ? styles.paid : styles.pending
                            }`}
                          >
                            {isPaid ? "Paid" : "Pending"}
                          </span>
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

export default MyPayslips;
