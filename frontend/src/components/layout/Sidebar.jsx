import { sections } from "../../routes/platformSections";
import { logout } from "../../services/team";
import { NavLink } from "react-router-dom";
import {
  FolderKanban,
  LayoutDashboard,
  Users,
  CalendarClock,
  CalendarCheck,
  Wallet,
  CalendarDays,
  FileBarChart,
  Settings,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  LogOut,
  X,
  BriefcaseBusiness,
  ListTodo,
  UserRound,
  UsersRound,
} from "lucide-react";
import { canViewTeamTasks, PERMISSIONS, PLATFORM_PERMISSIONS, ROLES, hasPermission } from "../../auth/permissions";
import { useWorkspace } from "../../context/WorkspaceContext";

const shifts = { name: "Shifts", path: "/shifts", icon: CalendarClock, permission: PERMISSIONS.SHIFTS_VIEW };

const settings = { name: "Settings", path: "/settings", icon: Settings, permission: PERMISSIONS.SETTINGS_VIEW };

const menuItems = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard, permission: PERMISSIONS.DASHBOARD_VIEW },
  { name: "Employees", path: "/employees", icon: Users, permission: PERMISSIONS.EMPLOYEES_VIEW },
  { name: "Organization", path: "/departments", icon: UsersRound, permission: PERMISSIONS.EMPLOYEES_VIEW },
  shifts,
  { name: "Attendance", path: "/attendance", icon: CalendarCheck, permission: PERMISSIONS.ATTENDANCE_VIEW },
  { name: "Holiday Management", path: "/holidays", icon: CalendarDays, permission: PERMISSIONS.HOLIDAYS_VIEW },
  { name: "Month Closing", path: "/month-closing", icon: CalendarDays, permission: PERMISSIONS.MONTHS_MANAGE },
  { name: "Projects", path: "/projects", icon: FolderKanban, permission: PERMISSIONS.PROJECTS_VIEW },
  { name: "Task Assignment", path: "/tasks", icon: ListTodo, permission: PERMISSIONS.TASKS_VIEW },
  { name: "Payroll", path: "/payroll", icon: Wallet, permission: PERMISSIONS.PAYROLL_VIEW },
  { name: "Leaves", path: "/leaves", icon: CalendarDays, permission: PERMISSIONS.LEAVES_VIEW },
  { name: "Reports", path: "/reports", icon: FileBarChart, permission: PERMISSIONS.REPORTS_VIEW },
  { name: "Users & Roles", path: "/access", icon: ShieldCheck, permission: PERMISSIONS.ACCESS_VIEW },
  settings,
];

const employeeMenuItems = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard, permission: PERMISSIONS.DASHBOARD_VIEW },
  ...menuItems.filter(item => item.permission === PERMISSIONS.EMPLOYEES_VIEW),
  { name: "Projects", path: "/projects", icon: FolderKanban, permission: PERMISSIONS.PROJECTS_VIEW },
  { name: "Team Tasks", path: "/tasks/team", icon: ListTodo, permission: PERMISSIONS.EMPLOYEE_SELF_TASKS_VIEW },
  { name: "My Tasks", path: "/employee/tasks", icon: ListTodo, permission: PERMISSIONS.EMPLOYEE_SELF_TASKS_VIEW },
  { name: "Team", path: "/employee/team", icon: UsersRound, permission: PERMISSIONS.EMPLOYEE_SELF_TEAM_VIEW },
  shifts,
  { name: "Attendance", path: "/attendance", icon: CalendarCheck, permission: PERMISSIONS.ATTENDANCE_VIEW },
  { name: "Self History", path: "/employee/self-history", icon: CalendarCheck, permission: PERMISSIONS.EMPLOYEE_SELF_ATTENDANCE_VIEW },
  { name: "Holiday Management", path: "/holidays", icon: CalendarDays, permission: PERMISSIONS.HOLIDAYS_VIEW },
  { name: "Team Leave", path: "/leaves", icon: CalendarDays, permission: PERMISSIONS.LEAVES_VIEW },
  { name: "Leave Request", path: "/employee/leave-request", icon: CalendarDays, permission: PERMISSIONS.EMPLOYEE_SELF_LEAVES_VIEW },
  { name: "Profile", path: "/employee/profile", icon: UserRound, permission: PERMISSIONS.EMPLOYEE_SELF_PROFILE_VIEW },
  settings,
];

const workspaceMenus = {
  [ROLES.PLATFORM_ADMIN]: [
    ...sections.map(item => ({ ...item, permission: item.slug === "companies" ? PLATFORM_PERMISSIONS.COMPANIES_VIEW : PLATFORM_PERMISSIONS.PLATFORM_DASHBOARD_VIEW })),
    { name: "Profile", path: "/account", icon: UserRound, permission: PLATFORM_PERMISSIONS.PLATFORM_DASHBOARD_VIEW },
  ],
  [ROLES.SUPER_ADMIN]: menuItems,
  [ROLES.HR]: menuItems,
  [ROLES.MANAGER]: employeeMenuItems,
  [ROLES.TEAM_LEAD]: employeeMenuItems,
  [ROLES.EMPLOYEE]: employeeMenuItems,
};

function Sidebar({
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
}) {
  const { role, company, isPlatformAdmin } = useWorkspace();
  const roleMenuItems = workspaceMenus[role];
  if (!roleMenuItems) return null;
  const availableMenuItems = roleMenuItems.filter((item) => hasPermission(role, item.permission) &&
    (item.path !== "/tasks/team" || canViewTeamTasks(role)));

  return (
    <>
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-[rgba(9,30,66,0.55)] backdrop-blur-sm lg:hidden"
        />
      )}

      <aside id="workspace-navigation"
        className={`
          fixed left-0 top-0 z-50 flex h-dvh max-w-[88vw] flex-col
          overflow-hidden border-r border-[var(--color-border)]
          bg-[var(--color-sidebar)] text-[var(--color-text-primary)]
          shadow-xl shadow-black/5
          transition-all duration-300 ease-in-out
          ${collapsed ? "w-20" : "w-64"}
          ${mobileOpen ? "translate-x-0" : "invisible -translate-x-full lg:visible"}
          lg:translate-x-0
        `}
      >
        {/* Brand Section */}
        <div
          className={`flex h-14 shrink-0 items-center border-b border-[var(--color-border)]
          ${collapsed ? "justify-center px-1" : "justify-between px-3 lg:px-5"}`}
        >
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[var(--color-primary)] text-[var(--color-accent)]">
              <BriefcaseBusiness size={21} strokeWidth={2} />
            </div>

            {!collapsed && (
              <div className="min-w-0">
                <h2 className="text-[19px] font-bold tracking-tight text-[var(--color-text-primary)]">
                  PayFlow
                </h2>

                <p className="mt-0.5 whitespace-nowrap text-[9px] font-semibold uppercase tracking-[1.6px] text-[var(--color-text-muted)]">
                  {isPlatformAdmin ? "Platform Admin" : "Payroll Management"}
                </p>
              </div>
            )}
          </div>

          <button type="button" aria-label="Close navigation" onClick={() => setMobileOpen(false)}
            className="shrink-0 rounded-lg p-2 lg:hidden">
            <X size={18} />
          </button>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden rounded-lg p-1.5 text-[var(--color-text-muted)] transition hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-primary)] lg:block"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <ChevronRight size={17} />
            ) : (
              <ChevronLeft size={17} />
            )}
          </button>
        </div>

        {/* Navigation */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-3 lg:py-4">
          {!collapsed && (
            <div className="mb-4 px-3">
              <p className="text-[10px] font-bold uppercase tracking-[1.7px] text-[var(--color-text-light)]">
                Workspace
              </p>
            </div>
          )}

          <nav className="space-y-0.5">
            {availableMenuItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/" || item.path === "/platform"}
                  onClick={() => setMobileOpen(false)}
                  title={collapsed ? item.name : ""}
                  className={({ isActive }) => `
                    group flex items-center gap-2 rounded
                    px-2 py-1 transition-colors
                    ${collapsed ? "justify-center" : ""}
                    ${
                      isActive
                        ? "bg-[var(--color-accent-light)] text-[var(--color-accent-dark)] shadow-[inset_3px_0_0_var(--color-primary)]"
                        : "text-[var(--color-text-muted)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text-primary)]"
                    }
                  `}
                >
                  {({ isActive }) => (
                    <>
                      <div
                        className={`
                          flex h-8 w-8 shrink-0 items-center justify-center rounded-lg
                          transition-colors
                          ${
                            isActive
                              ? "text-[var(--color-accent-dark)]"
                              : "text-[var(--color-text-light)] group-hover:text-[var(--color-primary)]"
                          }
                        `}
                      >
                        <Icon
                          size={19}
                          strokeWidth={isActive ? 2.2 : 1.8}
                        />
                      </div>

                      {!collapsed && (
                        <span
                          className={`${isPlatformAdmin ? "text-xs" : "whitespace-nowrap text-[13px]"} ${
                            isActive
                              ? "font-semibold"
                              : "font-medium"
                          }`}
                        >
                          {item.name}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>

          {!collapsed && !isPlatformAdmin && (
            <div className="mt-8 border-t border-[var(--color-border)] px-3 pt-5">
              <p className="text-sm font-semibold [overflow-wrap:anywhere]">{company?.name || "Manage your workforce"}</p>
              {company?.code && <p className="mt-1 text-xs text-[var(--color-text-muted)] [overflow-wrap:anywhere]">{company.code}</p>}
            </div>
          )}
        </div>

        {/* Bottom Section */}
        <div className="shrink-0 border-t border-[var(--color-border)] p-3">
          <button
            onClick={logout}
            title={collapsed ? "Logout" : ""}
            className={`
              group flex w-full items-center gap-2 rounded-md px-2 py-1
              text-[var(--color-text-muted)] transition-all duration-200
              hover:bg-[var(--color-danger-bg)] hover:text-[var(--color-danger)]
              ${collapsed ? "justify-center" : ""}
            `}
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center">
              <LogOut size={19} strokeWidth={1.8} />
            </div>

            {!collapsed && (
              <span className="text-[13px] font-medium">
                Logout
              </span>
            )}
          </button>

          {!collapsed && (
            <p className="mt-2 px-3 pb-1 text-[10px] text-[var(--color-text-light)]">
              PayFlow Workspace
            </p>
          )}
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
