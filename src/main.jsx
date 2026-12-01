import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import { TasksProvider } from "./context/TasksContext";
import { ProjectsProvider } from "./context/ProjectsContext";
import { ActivityProvider } from "./context/ActivityContext";
import { EmployeesProvider } from "./context/EmployeesContext";
import { DepartmentsProvider } from "./context/DepartmentsContext";
import { LeaveProvider } from "./context/LeaveContext";
import { LeavePolicyProvider } from "./context/LeavePolicyContext";
import { PublicHolidaysProvider } from "./context/PublicHolidaysContext";
import { AttendanceProvider } from "./context/AttendanceContext";
import { PayrollProvider } from "./context/PayrollContext";
import { NotificationsProvider } from "./context/NotificationsContext";

import "./index.css";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <ProjectsProvider>
        <TasksProvider>
          <ActivityProvider>
            <EmployeesProvider>
              <DepartmentsProvider>
                <LeavePolicyProvider>
                  <PublicHolidaysProvider>
                    <LeaveProvider>
                      <AttendanceProvider>
                        <PayrollProvider>
                          <NotificationsProvider>
                            <App />
                          </NotificationsProvider>
                        </PayrollProvider>
                      </AttendanceProvider>
                    </LeaveProvider>
                  </PublicHolidaysProvider>
                </LeavePolicyProvider>
              </DepartmentsProvider>
            </EmployeesProvider>
          </ActivityProvider>
        </TasksProvider>
      </ProjectsProvider>
    </BrowserRouter>
  </StrictMode>,
);
