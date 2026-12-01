import { createContext, useContext, useEffect, useState } from "react";

const EmployeesContext = createContext(null);

const initialEmployees = [
  {
    id: 1,
    name: "Sarah Johnson",
    email: "sarah@meezak.com",
    role: "Frontend Developer",
    department: "Engineering",
    status: "Active",
    employmentType: "Full-time",
    joinDate: "2025-03-12",
  },
  {
    id: 2,
    name: "Michael Brown",
    email: "michael@meezak.com",
    role: "UI/UX Designer",
    department: "Design",
    status: "Active",
    employmentType: "Full-time",
    joinDate: "2025-06-20",
  },
  {
    id: 3,
    name: "Emily Davis",
    email: "emily@meezak.com",
    role: "HR Manager",
    department: "Human Resources",
    status: "Active",
    employmentType: "Full-time",
    joinDate: "2024-11-05",
  },
];

export function EmployeesProvider({ children }) {
  const [employees, setEmployees] = useState(() => {
    const savedEmployees = localStorage.getItem("meezak-employees");

    if (savedEmployees) {
      try {
        return JSON.parse(savedEmployees);
      } catch {
        return initialEmployees;
      }
    }

    return initialEmployees;
  });

  useEffect(() => {
    localStorage.setItem("meezak-employees", JSON.stringify(employees));
  }, [employees]);

  return (
    <EmployeesContext.Provider value={{ employees, setEmployees }}>
      {children}
    </EmployeesContext.Provider>
  );
}

export function useEmployees() {
  return useContext(EmployeesContext);
}
