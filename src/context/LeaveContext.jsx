import { createContext, useContext, useEffect, useState } from "react";

const LeaveContext = createContext(null);

const initialLeaves = [
  {
    id: 1,
    employeeId: 1,
    employeeName: "Sarah Johnson",
    leaveType: "Annual Leave",
    startDate: "2026-12-10",
    endDate: "2026-12-15",
    reason: "Family vacation",
    status: "Pending",
    appliedDate: "2026-11-28",
  },
  {
    id: 2,
    employeeId: 2,
    employeeName: "Michael Brown",
    leaveType: "Sick Leave",
    startDate: "2026-12-03",
    endDate: "2026-12-04",
    reason: "Medical appointment",
    status: "Approved",
    appliedDate: "2026-11-25",
  },
];

export function LeaveProvider({ children }) {
  const [leaves, setLeaves] = useState(() => {
    try {
      const savedLeaves = localStorage.getItem("meezak-leaves");

      return savedLeaves ? JSON.parse(savedLeaves) : initialLeaves;
    } catch {
      return initialLeaves;
    }
  });

  useEffect(() => {
    localStorage.setItem("meezak-leaves", JSON.stringify(leaves));
  }, [leaves]);

  return (
    <LeaveContext.Provider value={{ leaves, setLeaves }}>
      {children}
    </LeaveContext.Provider>
  );
}

export function useLeave() {
  return useContext(LeaveContext);
}

export default LeaveProvider;
