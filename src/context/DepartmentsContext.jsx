import { createContext, useContext, useEffect, useState } from "react";

const DepartmentsContext = createContext(null);

const initialDepartments = [
  {
    id: 1,
    name: "Engineering",
    description: "Software development and engineering.",
  },
  {
    id: 2,
    name: "Design",
    description: "Product design and user experience.",
  },
  {
    id: 3,
    name: "Human Resources",
    description: "Employee management and recruitment.",
  },
  {
    id: 4,
    name: "Marketing",
    description: "Brand awareness and marketing activities.",
  },
  {
    id: 5,
    name: "Finance",
    description: "Company finances and accounting.",
  },
  {
    id: 6,
    name: "Product",
    description: "Product planning and management.",
  },
  {
    id: 7,
    name: "Operations",
    description: "Daily business operations.",
  },
];

export function DepartmentsProvider({ children }) {
  const [departments, setDepartments] = useState(() => {
    const savedDepartments = localStorage.getItem("meezak-departments");

    if (savedDepartments) {
      try {
        return JSON.parse(savedDepartments);
      } catch {
        return initialDepartments;
      }
    }

    return initialDepartments;
  });

  useEffect(() => {
    localStorage.setItem("meezak-departments", JSON.stringify(departments));
  }, [departments]);

  return (
    <DepartmentsContext.Provider value={{ departments, setDepartments }}>
      {children}
    </DepartmentsContext.Provider>
  );
}

export function useDepartments() {
  return useContext(DepartmentsContext);
}
