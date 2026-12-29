import { Routes, Route, Navigate } from "react-router-dom";

import AdminLayout from "../components/layout/AdminLayout";

import Unavailable from "../components/Unavailable";
import Dashboard from "../pages/Dashboard";
import Account from "../pages/Account";
import Access from "../pages/Access";
import Employees from "../pages/Employees";
import Designations from "../pages/Designations";
import Departments from "../pages/Departments";
import Shifts from "../pages/Shifts";
import EmployeeLeavePage from "../pages/EmployeeLeavePage";
import TeamLeavePage from "../pages/TeamLeavePage";
import LeaveManagement from "../pages/LeaveManagement";
import Attendance from "../pages/Attendance";
import Settings from "../pages/Settings";
import EmployeeProfilePage from "../pages/EmployeeProfilePage";
import EmployeeTeamPage from "../pages/EmployeeTeamPage";
import EmployeeSelfHistoryPage from "../pages/EmployeeSelfHistoryPage";
import { PERMISSIONS, ROLES, hasPermission } from "../auth/permissions";
import { useWorkspace } from "../context/WorkspaceContext";

function PermissionRoute({ permission, children }) {
  const { role, user, activeEmployeeId, employeeError, employeeInactive, retryEmployee } = useWorkspace();
  if (!hasPermission(role, permission)) return <Navigate to="/" replace />;
  if (user.mustChangePassword) return <Account passwordRequired />;
  const managerLeave = role === ROLES.MANAGER && [PERMISSIONS.LEAVES_VIEW, PERMISSIONS.EMPLOYEE_SELF_LEAVES_VIEW].includes(permission);
  if ((role !== ROLES.EMPLOYEE && !managerLeave) || activeEmployeeId) return children;
  if (employeeError?.status === 403 && /temporary password/i.test(employeeError.message)) {
    return <Account passwordRequired />;
  }
  const missing = employeeError?.status === 404;
  return <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center text-sm">
    <p role="status">{employeeInactive ? "Your employee record is inactive. Contact HR." :
      missing ? "No employee record is linked to this login. Contact HR." :
      employeeError ? "Could not load your employee details." : "Loading your employee details..."}</p>
    {(employeeError || employeeInactive) && <button onClick={retryEmployee} className="mt-4 rounded-xl bg-[var(--color-primary)] px-4 py-2 text-[var(--color-accent)]">Retry</button>}
  </section>;
}

function AppRoutes() {
  const { role } = useWorkspace();
  if (!role) {
    return <Account limited />;
  }
  return (
    <Routes>
      <Route path="*" element={<Navigate to="/" replace />} />
      <Route element={<AdminLayout />}>
        <Route path="/account" element={<Account />} />
        <Route path="/access" element={
          <PermissionRoute permission={PERMISSIONS.ACCESS_VIEW}>
            <Access />
          </PermissionRoute>
        } />
        <Route
          path="/"
          element={
            <PermissionRoute permission={PERMISSIONS.DASHBOARD_VIEW}>
              <Dashboard />
            </PermissionRoute>
          }
        />
        <Route path="/employee/profile" element={<PermissionRoute permission={PERMISSIONS.EMPLOYEE_SELF_PROFILE_VIEW}><EmployeeProfilePage /></PermissionRoute>} />
        <Route path="/employee/tasks" element={<PermissionRoute permission={PERMISSIONS.EMPLOYEE_SELF_TASKS_VIEW}><Unavailable title="My Tasks" /></PermissionRoute>} />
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
        <Route path="/shifts" element={<PermissionRoute permission={PERMISSIONS.SHIFTS_VIEW}><Shifts /></PermissionRoute>} />
        <Route path="/designations" element={<PermissionRoute permission={PERMISSIONS.EMPLOYEES_VIEW}><Designations /></PermissionRoute>} />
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
              <Unavailable title="Task Assignment" />
            </PermissionRoute>
          }
        />
        <Route
          path="/payroll"
          element={
            <PermissionRoute permission={PERMISSIONS.PAYROLL_VIEW}>
              <Unavailable title="Payroll" />
            </PermissionRoute>
          }
        />
        <Route
          path="/leaves"
          element={
            <PermissionRoute permission={PERMISSIONS.LEAVES_VIEW}>
              {role === ROLES.MANAGER ? <TeamLeavePage /> : <LeaveManagement />}
            </PermissionRoute>
          }
        />
        <Route
          path="/reports"
          element={
            <PermissionRoute permission={PERMISSIONS.REPORTS_VIEW}>
              <Attendance report />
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
