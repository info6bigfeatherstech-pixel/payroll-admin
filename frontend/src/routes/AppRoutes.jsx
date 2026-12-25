import { Routes, Route, Navigate } from "react-router-dom";

import AdminLayout from "../components/layout/AdminLayout";

import Dashboard from "../pages/Dashboard";
import Employees from "../pages/Employees";
import Departments from "../pages/Departments";
import Attendance from "../pages/Attendance";
import TaskAssignment from "../pages/TaskAssignment";
import Payroll from "../pages/Payroll";
import LeaveManagement from "../pages/LeaveManagement";
import Reports from "../pages/Reports";
import Settings from "../pages/Settings";
import EmployeeProfilePage from "../pages/EmployeeProfilePage";
import EmployeeLeavePage from "../pages/EmployeeLeavePage";
import EmployeeTasksPage from "../pages/EmployeeTasksPage";
import EmployeeTeamPage from "../pages/EmployeeTeamPage";
import EmployeeSelfHistoryPage from "../pages/EmployeeSelfHistoryPage";
import { PERMISSIONS, hasPermission } from "../auth/permissions";
import { useWorkspace } from "../context/WorkspaceContext";

function PermissionRoute({ permission, children }) {
  const { role } = useWorkspace();
  return hasPermission(role, permission) ? (
    children
  ) : (
    <Navigate to="/" replace />
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route
          path="/"
          element={
            <PermissionRoute permission={PERMISSIONS.DASHBOARD_VIEW}>
              <Dashboard />
            </PermissionRoute>
          }
        />
        <Route path="/employee/profile" element={<PermissionRoute permission={PERMISSIONS.EMPLOYEE_SELF_PROFILE_VIEW}><EmployeeProfilePage /></PermissionRoute>} />
        <Route path="/employee/tasks" element={<PermissionRoute permission={PERMISSIONS.EMPLOYEE_SELF_TASKS_VIEW}><EmployeeTasksPage /></PermissionRoute>} />
        <Route path="/employee/team" element={<PermissionRoute permission={PERMISSIONS.EMPLOYEE_SELF_TEAM_VIEW}><EmployeeTeamPage /></PermissionRoute>} />
        <Route path="/employee/leave-request" element={<PermissionRoute permission={PERMISSIONS.EMPLOYEE_SELF_LEAVES_VIEW}><EmployeeLeavePage /></PermissionRoute>} />
        <Route path="/employee/self-history" element={<PermissionRoute permission={PERMISSIONS.EMPLOYEE_SELF_ATTENDANCE_VIEW}><EmployeeSelfHistoryPage /></PermissionRoute>} />
        <Route
          path="/employees"
          element={
            <PermissionRoute permission={PERMISSIONS.EMPLOYEES_VIEW}>
              <Employees />
            </PermissionRoute>
          }
        />
        <Route
          path="/departments"
          element={
            <PermissionRoute permission={PERMISSIONS.EMPLOYEES_VIEW}>
              <Departments />
            </PermissionRoute>
          }
        />
        <Route
          path="/attendance"
          element={
            <PermissionRoute permission={PERMISSIONS.ATTENDANCE_VIEW}>
              <Attendance />
            </PermissionRoute>
          }
        />
        <Route
          path="/tasks"
          element={
            <PermissionRoute permission={PERMISSIONS.TASKS_VIEW}>
              <TaskAssignment />
            </PermissionRoute>
          }
        />
        <Route
          path="/payroll"
          element={
            <PermissionRoute permission={PERMISSIONS.PAYROLL_VIEW}>
              <Payroll />
            </PermissionRoute>
          }
        />
        <Route
          path="/leaves"
          element={
            <PermissionRoute permission={PERMISSIONS.LEAVES_VIEW}>
              <LeaveManagement />
            </PermissionRoute>
          }
        />
        <Route
          path="/reports"
          element={
            <PermissionRoute permission={PERMISSIONS.REPORTS_VIEW}>
              <Reports />
            </PermissionRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <PermissionRoute permission={PERMISSIONS.SETTINGS_OPERATIONAL_MANAGE}>
              <Settings />
            </PermissionRoute>
          }
        />
      </Route>
    </Routes>
  );
}

export default AppRoutes;
