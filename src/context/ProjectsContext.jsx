import { createContext, useContext, useEffect, useState } from "react";

const ProjectsContext = createContext(null);

const initialProjects = [
  {
    id: 1,
    name: "Website Redesign",
    description: "Redesign the company website.",
  },
  {
    id: 2,
    name: "Mobile Application",
    description: "Build a mobile application.",
  },
  {
    id: 3,
    name: "Marketing Campaign",
    description: "Prepare the next marketing campaign.",
  },
];

export function ProjectsProvider({ children }) {
  const [projects, setProjects] = useState(() => {
    const savedProjects = localStorage.getItem("taskflow-projects");

    if (savedProjects) {
      try {
        return JSON.parse(savedProjects);
      } catch {
        return initialProjects;
      }
    }

    return initialProjects;
  });

  useEffect(() => {
    localStorage.setItem("taskflow-projects", JSON.stringify(projects));
  }, [projects]);

  return (
    <ProjectsContext.Provider value={{ projects, setProjects }}>
      {children}
    </ProjectsContext.Provider>
  );
}

export function useProjects() {
  return useContext(ProjectsContext);
}
