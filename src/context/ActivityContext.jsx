import { createContext, useContext, useEffect, useState } from "react";

const ActivityContext = createContext(null);

export function ActivityProvider({ children }) {
  const [activities, setActivities] = useState(() => {
    const savedActivities = localStorage.getItem("taskflow-activities");

    if (savedActivities) {
      try {
        return JSON.parse(savedActivities);
      } catch {
        return [];
      }
    }

    return [];
  });

  useEffect(() => {
    localStorage.setItem("taskflow-activities", JSON.stringify(activities));
  }, [activities]);

  function addActivity(message) {
    const newActivity = {
      id: Date.now(),
      message,
      date: new Date().toISOString(),
    };

    setActivities((previousActivities) => [newActivity, ...previousActivities]);
  }

  return (
    <ActivityContext.Provider value={{ activities, addActivity }}>
      {children}
    </ActivityContext.Provider>
  );
}

export function useActivity() {
  return useContext(ActivityContext);
}
