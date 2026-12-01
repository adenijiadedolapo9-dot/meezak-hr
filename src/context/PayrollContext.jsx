import { createContext, useContext, useEffect, useState } from "react";

const PayrollContext = createContext(null);

export function PayrollProvider({ children }) {
  const [salaryRecords, setSalaryRecords] = useState(() => {
    try {
      const savedRecords = localStorage.getItem("meezak-salary-records");
      return savedRecords ? JSON.parse(savedRecords) : [];
    } catch {
      return [];
    }
  });

  const [payrollHistory, setPayrollHistory] = useState(() => {
    try {
      const savedHistory = localStorage.getItem("meezak-payroll-history");
      return savedHistory ? JSON.parse(savedHistory) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(
      "meezak-salary-records",
      JSON.stringify(salaryRecords),
    );
  }, [salaryRecords]);

  useEffect(() => {
    localStorage.setItem(
      "meezak-payroll-history",
      JSON.stringify(payrollHistory),
    );
  }, [payrollHistory]);

  return (
    <PayrollContext.Provider
      value={{
        salaryRecords,
        setSalaryRecords,
        payrollHistory,
        setPayrollHistory,
      }}
    >
      {children}
    </PayrollContext.Provider>
  );
}

export function usePayroll() {
  const context = useContext(PayrollContext);

  if (!context) {
    throw new Error("usePayroll must be used inside PayrollProvider");
  }

  return context;
}
