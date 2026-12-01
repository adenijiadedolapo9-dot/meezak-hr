import { createContext, useContext, useEffect, useState } from "react";

const AttendanceContext = createContext(null);

export function AttendanceProvider({ children }) {
  const [attendance, setAttendance] = useState(() => {
    const savedAttendance = localStorage.getItem("meezak-attendance");

    if (savedAttendance) {
      try {
        return JSON.parse(savedAttendance);
      } catch {
        return [];
      }
    }

    return [];
  });

  useEffect(() => {
    localStorage.setItem("meezak-attendance", JSON.stringify(attendance));
  }, [attendance]);

  return (
    <AttendanceContext.Provider value={{ attendance, setAttendance }}>
      {children}
    </AttendanceContext.Provider>
  );
}

export function useAttendance() {
  return useContext(AttendanceContext);
}
