import { createContext, useContext, useEffect, useState } from "react";

const TasksContext = createContext(null);

const initialTasks = [
  {
    id: 1,
    title: "Design homepage",
    project: "Website Redesign",
    priority: "High",
    status: "In Progress",
    dueDate: "2026-12-02",
  },
  {
    id: 2,
    title: "Create login page",
    project: "Mobile Application",
    priority: "Medium",
    status: "Pending",
    dueDate: "2026-12-05",
  },
  {
    id: 3,
    title: "Prepare campaign content",
    project: "Marketing Campaign",
    priority: "Low",
    status: "Completed",
    dueDate: "2026-11-28",
  },
];

export function TasksProvider({ children }) {
  const [tasks, setTasks] = useState(() => {
    const savedTasks = localStorage.getItem("taskflow-tasks");
    
    console.log("Tasks loaded from storage:", savedTasks);
    if (savedTasks) {
      try {
        return JSON.parse(savedTasks);
      } catch {
        return initialTasks;
      }
    }

    return initialTasks;
  });

  useEffect(() => {
    localStorage.setItem("taskflow-tasks", JSON.stringify(tasks));
  }, [tasks]);

  return (
    <TasksContext.Provider value={{ tasks, setTasks }}>
      {children}
    </TasksContext.Provider>
  );
}

export function useTasks() {
  return useContext(TasksContext);
}
