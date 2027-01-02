import TaskAssignment from "../pages/TaskAssignment";
import EmployeeTasksPage from "../pages/EmployeeTasksPage";
import Projects from "../pages/Projects";
import ProjectDetails from "../pages/ProjectDetails";
import Center, { PlatformSource } from "../pages/platform/Center";
import { sections } from "./platformSections";
import MonthClosing from "../pages/MonthClosing";
import { Routes, Route, Navigate } from "react-router-dom";

import AdminLayout from "../components/layout/AdminLayout";

import Unavailable from "../components/Unavailable";
import Dashboard from "../pages/Dashboard";
import PlatformDashboard from "../pages/PlatformDashboard";
import Account from "../pages/Account";
import Access from "../pages/Access";
import EmployeeDetails from "../pages/EmployeeDetails";
import Employees from "../pages/Employees";
import Organization from "../pages/Organization";
import Shifts from "../pages/Shifts";
import EmployeeLeavePage from "../pages/EmployeeLeavePage";
import TeamLeavePage from "../pages/TeamLeavePage";
import LeaveManagement from "../pages/LeaveManagement";
import HolidayManagement from "../pages/HolidayManagement";
import Attendance from "../pages/Attendance";
import Settings from "../pages/Settings";
import EmployeeProfilePage from "../pages/EmployeeProfilePage";
import EmployeeTeamPage from "../pages/EmployeeTeamPage";
import EmployeeSelfHistoryPage from "../pages/EmployeeSelfHistoryPage";
import { canViewTeamTasks, taskPermission, PERMISSIONS, PLATFORM_PERMISSIONS, ROLES, hasPermission } from "../auth/permissions";
import { useWorkspace } from "../context/WorkspaceContext";
import { logout } from "../services/team";

// The company roles share one URL. Dashboard selects the view from the authenticated role.
function defaultDashboard(role, company) {
  switch (role) {
    case ROLES.PLATFORM_ADMIN:
      return company === null && hasPermission(role, PLATFORM_PERMISSIONS.PLATFORM_DASHBOARD_VIEW)
        ? "/platform" : null;
    case ROLES.SUPER_ADMIN:
    case ROLES.HR:
    case ROLES.MANAGER:
    case ROLES.TEAM_LEAD:
    case ROLES.EMPLOYEE:
      return company?.id && hasPermission(role, PERMISSIONS.DASHBOARD_VIEW) ? "/" : null;
    default:
      return null;
  }
}

function PermissionRoute({ permission, children }) {
  const { role, user, activeEmployeeId, employeeError, employeeInactive, retryEmployee } = useWorkspace();
  if (!hasPermission(role, permission)) {
    const home = defaultDashboard(role, user.company);
    return home ? <Navigate to={home} replace /> : <Account limited />;
  }
  const managerLeave = role === ROLES.MANAGER && [PERMISSIONS.LEAVES_VIEW, PERMISSIONS.EMPLOYEE_SELF_LEAVES_VIEW].includes(permission);
  if ((![ROLES.EMPLOYEE, ROLES.TEAM_LEAD].includes(role) && !managerLeave) || activeEmployeeId) return children;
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
  const { role, user, companyError, companyLoading, retryCompany } = useWorkspace();
  if (user.mustChangePassword) return <Account passwordRequired />;
  const home = defaultDashboard(role, user.company);
  if (!home) return <Account limited />;
  if (role === ROLES.PLATFORM_ADMIN) {
    return (
      <Routes>
        <Route element={<AdminLayout home={home} />}>
          <Route element={<PlatformSource />}>
            {sections.map(section => (section.slug !== "companies" || hasPermission(role, PLATFORM_PERMISSIONS.COMPANIES_VIEW)) &&
              <Route key={section.path} path={section.path + (section.slug === "companies" ? "/:id?" : "")} element={<Center section={section} />} />)}
          </Route>
          <Route path="/platform/live" element={<PlatformDashboard />} />
          {hasPermission(role, PLATFORM_PERMISSIONS.COMPANIES_VIEW) &&
            <Route path="/platform/directory" element={<PlatformDashboard directory />} />}
          <Route path="/account" element={<Account />} />
        </Route>
        <Route path="*" element={<Navigate to={home} replace />} />
      </Routes>
    );
  }
  if (companyError) {
    const message = companyError.status === 403 ? "Company access denied." :
      companyError.status === 404 ? "Your company is unavailable." : "Could not verify your company.";
    return <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[var(--color-workspace)] p-8 text-sm">
      <p role="alert">{message}</p>
      <button type="button" className="primary-action" disabled={companyLoading} onClick={retryCompany}>
        {companyLoading ? "Retrying…" : "Retry"}
      </button>
      <button type="button" className="font-semibold" onClick={logout}>Logout</button>
    </main>;
  }
  return (
    <Routes>
      <Route path="*" element={<Navigate to={home} replace />} />
      <Route element={<AdminLayout home={home} />}>
        <Route path="/account" element={<Account />} />
        <Route path="/access" element={
          <PermissionRoute permission={PERMISSIONS.ACCESS_VIEW}>
            <Access />
          </PermissionRoute>
        } />
        <Route
          path={home}
          element={
            <PermissionRoute permission={PERMISSIONS.DASHBOARD_VIEW}>
              <Dashboard />
            </PermissionRoute>
          }
        />
        <Route path="/employee/profile" element={<PermissionRoute permission={PERMISSIONS.EMPLOYEE_SELF_PROFILE_VIEW}><EmployeeProfilePage /></PermissionRoute>} />
        <Route path="/projects" element={<PermissionRoute permission={PERMISSIONS.PROJECTS_VIEW}><Projects /></PermissionRoute>} />
        <Route path="/projects/:id" element={<PermissionRoute permission={PERMISSIONS.PROJECTS_VIEW}><ProjectDetails /></PermissionRoute>} />
        <Route path="/tasks/team" element={canViewTeamTasks(role)
          ? <PermissionRoute permission={taskPermission(role)}><TaskAssignment scope="team" /></PermissionRoute>
          : <Navigate to="/" replace />} />
        <Route path="/tasks/:id" element={<PermissionRoute permission={taskPermission(role)}><TaskAssignment scope="detail" /></PermissionRoute>} />
        <Route path="/employee/tasks" element={<PermissionRoute permission={PERMISSIONS.EMPLOYEE_SELF_TASKS_VIEW}><EmployeeTasksPage /></PermissionRoute>} />
        <Route path="/employee/team" element={<PermissionRoute permission={PERMISSIONS.EMPLOYEE_SELF_TEAM_VIEW}><EmployeeTeamPage /></PermissionRoute>} />
        <Route path="/employee/leave-request" element={<PermissionRoute permission={PERMISSIONS.EMPLOYEE_SELF_LEAVES_VIEW}><EmployeeLeavePage /></PermissionRoute>} />
        <Route path="/holidays" element={<PermissionRoute permission={PERMISSIONS.HOLIDAYS_VIEW}><HolidayManagement /></PermissionRoute>} />
        <Route path="/employee/self-history" element={<PermissionRoute permission={PERMISSIONS.EMPLOYEE_SELF_ATTENDANCE_VIEW}><EmployeeSelfHistoryPage /></PermissionRoute>} />
        <Route
          path="/employees"
          element={
            <PermissionRoute permission={PERMISSIONS.EMPLOYEES_VIEW}>
              <Employees />
            </PermissionRoute>
          }
        />
        <Route path="/employees/:employeeId" element={
          <PermissionRoute permission={PERMISSIONS.EMPLOYEES_VIEW}><EmployeeDetails /></PermissionRoute>
        } />
        <Route path="/shifts" element={<PermissionRoute permission={PERMISSIONS.SHIFTS_VIEW}><Shifts /></PermissionRoute>} />
        <Route path="/designations" element={<Navigate replace to="/departments?tab=designations" />} />
        <Route
          path="/departments"
          element={
            <PermissionRoute permission={PERMISSIONS.EMPLOYEES_VIEW}>
              <Organization />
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
          path="/month-closing"
          element={
            <PermissionRoute permission={PERMISSIONS.MONTHS_MANAGE}>
              <MonthClosing />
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
