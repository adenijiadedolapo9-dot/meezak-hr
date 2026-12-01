import { Routes, Route, Navigate, useLocation } from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import MyTasks from "./pages/MyTasks";
import TaskDetails from "./pages/TaskDetails";
import ActivityLog from "./pages/ActivityLog";
import Employees from "./pages/Employees";
import Departments from "./pages/Departments";
import Leave from "./pages/Leave";
import Login from "./pages/Login";
import Attendance from "./pages/Attendance";
import AttendanceReports from "./pages/AttendanceReports";
import BiometricImport from "./pages/BiometricImport";
import Payroll from "./pages/Payroll";
import EmployeeDashboard from "./pages/EmployeeDashboard";
import EmployeeLeave from "./pages/EmployeeLeave";
import MyPayslips from "./pages/MyPayslips";
import PublicHolidays from "./pages/PublicHolidays";
import Settings from "./pages/Settings";
import Register from "./pages/Register";
import HelpSupport from "./pages/HelpSupport";
import MyProfile from "./pages/MyProfile";

function App() {
  const location = useLocation();

  const userRole = localStorage.getItem("meezak-user-role");
  const isHR = userRole === "HR Administrator";
  const isEmployee = userRole === "Employee";
  const isLoggedIn = isHR || isEmployee;

  return (
    <Routes location={location}>
      <Route path="/" element={<Navigate to="/login" replace />} />

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/employee-dashboard"
        element={
          isEmployee ? <EmployeeDashboard /> : <Navigate to="/login" replace />
        }
      />

      <Route
        path="/dashboard"
        element={isHR ? <Dashboard /> : <Navigate to="/login" replace />}
      />

      <Route
        path="/tasks"
        element={isHR ? <MyTasks /> : <Navigate to="/login" replace />}
      />

      <Route
        path="/tasks/:id"
        element={isHR ? <TaskDetails /> : <Navigate to="/login" replace />}
      />

      <Route
        path="/activity"
        element={isHR ? <ActivityLog /> : <Navigate to="/login" replace />}
      />

      <Route
        path="/employees"
        element={isHR ? <Employees /> : <Navigate to="/login" replace />}
      />

      <Route
        path="/departments"
        element={isHR ? <Departments /> : <Navigate to="/login" replace />}
      />

      <Route
        path="/attendance"
        element={isHR ? <Attendance /> : <Navigate to="/login" replace />}
      />

      <Route
        path="/attendance-reports"
        element={
          isHR ? <AttendanceReports /> : <Navigate to="/login" replace />
        }
      />

      <Route
        path="/biometric-import"
        element={isHR ? <BiometricImport /> : <Navigate to="/login" replace />}
      />

      <Route
        path="/payroll"
        element={isHR ? <Payroll /> : <Navigate to="/login" replace />}
      />

      <Route
        path="/leave"
        element={isHR ? <Leave /> : <Navigate to="/login" replace />}
      />

      <Route
        path="/my-leave"
        element={
          isLoggedIn ? <EmployeeLeave /> : <Navigate to="/login" replace />
        }
      />

      <Route
        path="/leave-calendar"
        element={<Navigate to="/leave" replace />}
      />

      <Route
        path="/public-holidays"
        element={isHR ? <PublicHolidays /> : <Navigate to="/login" replace />}
      />

      <Route
        path="/my-payslips"
        element={isEmployee ? <MyPayslips /> : <Navigate to="/login" replace />}
      />

      <Route
        path="/settings"
        element={isHR ? <Settings /> : <Navigate to="/login" replace />}
      />

      <Route
        path="/help"
        element={
          isLoggedIn ? <HelpSupport /> : <Navigate to="/login" replace />
        }
      />

      <Route
        path="/profile"
        element={isLoggedIn ? <MyProfile /> : <Navigate to="/login" replace />}
      />

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
