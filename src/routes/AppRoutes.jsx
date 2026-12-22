import { Routes, Route, Navigate } from "react-router-dom";

import AdminLayout from "../components/layout/AdminLayout";

import Dashboard from "../pages/Dashboard";
import Employees from "../pages/Employees";
import Attendance from "../pages/Attendance";
import TaskAssignment from "../pages/TaskAssignment";
import Payroll from "../pages/Payroll";
import LeaveManagement from "../pages/LeaveManagement";
import Reports from "../pages/Reports";
import Settings from "../pages/Settings";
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
        <Route
          path="/employees"
          element={
            <PermissionRoute permission={PERMISSIONS.EMPLOYEES_VIEW}>
              <Employees />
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
            <PermissionRoute permission={PERMISSIONS.SETTINGS_VIEW}>
              <Settings />
            </PermissionRoute>
          }
        />
      </Route>
    </Routes>
  );
}

export default AppRoutes;
