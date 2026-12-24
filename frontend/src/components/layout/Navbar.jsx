import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Bell,
  Menu,
  ChevronDown,
  UserRound,
  Settings,
  LogOut,
  Check,
  ShieldCheck,
} from "lucide-react";
import { PERMISSIONS, ROLES, ROLE_LABELS, hasPermission } from "../../auth/permissions";
import { useWorkspace } from "../../context/WorkspaceContext";

function Navbar({ setMobileOpen }) {
  const { role, setRole, employees, activeEmployeeId, setActiveEmployeeId, notifications, setNotifications } = useWorkspace();
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const currentRoleLabel = ROLE_LABELS[role] || ROLE_LABELS[ROLES.SUPER_ADMIN];
  const activeEmployee = employees.find((employee) => employee.employeeId === activeEmployeeId) || employees[0];
  const currentUserLabel = role === ROLES.EMPLOYEE
    ? activeEmployee?.name || "Employee User"
    : role === ROLES.HR
      ? "HR User"
      : "Admin User";
  const employeeInitials = currentUserLabel.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  const isEmployee = role === ROLES.EMPLOYEE;
  const employeeNotifications = isEmployee ? notifications.filter((item) => item.employeeId === activeEmployeeId).sort((a, b) => b.createdAt.localeCompare(a.createdAt)) : [];
  const unreadNotifications = employeeNotifications.filter((item) => !item.read).length;
  const markNotificationRead = (id) => setNotifications((current) => current.map((item) => item.id === id && item.employeeId === activeEmployeeId ? { ...item, read: true } : item));
  const markAllNotificationsRead = () => setNotifications((current) => current.map((item) => item.employeeId === activeEmployeeId ? { ...item, read: true } : item));

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-navbar)]/95 px-4 backdrop-blur-xl sm:px-6 lg:px-8">

      {/* Left Section */}
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        <button
          onClick={() => setMobileOpen(true)}
          className="rounded-xl border border-[var(--color-border)] p-2 text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text-primary)] lg:hidden"
        >
          <Menu size={20} />
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-lg font-bold tracking-tight text-[var(--color-text-primary)] sm:text-xl">
            {isEmployee ? "Employee Workspace" : role === ROLES.HR ? "HR Workspace" : "Admin Dashboard"}
          </h1>
          <p className="mt-0.5 hidden text-xs font-medium text-[var(--color-text-muted)] sm:block">
            {isEmployee ? "Your profile, attendance and assigned work" : role === ROLES.HR ? "People operations workspace" : "Manage your workforce and payroll"}
          </p>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-2 sm:gap-3 lg:gap-5">

        {/* Search */}
        <div className="group hidden h-10 items-center gap-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 transition-all duration-200 hover:border-[var(--color-border-hover)] hover:bg-[var(--color-surface)] focus-within:border-[var(--color-accent-dark)] focus-within:bg-[var(--color-surface)] focus-within:ring-4 focus-within:ring-[var(--color-accent)]/10 md:flex">
          <Search
            size={17}
            className="text-[var(--color-text-muted)] transition group-focus-within:text-[var(--color-text-primary)]"
          />
          <input
            type="text"
            placeholder="Search anything..."
            className="w-32 bg-transparent text-[13px] font-medium text-[var(--color-text-primary)] outline-none placeholder:font-normal placeholder:text-[var(--color-text-light)] lg:w-44"
          />
          <span className="rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--color-text-light)]">
            /
          </span>
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => {
              setNotificationOpen(!notificationOpen);
              setProfileOpen(false);
            }}
            className={`relative flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-200 ${
              notificationOpen
                ? "bg-[var(--color-primary)] text-[var(--color-accent)]"
                : "text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text-primary)]"
            }`}
          >
            <Bell size={20} strokeWidth={1.8} />
            {unreadNotifications > 0 && <span className="absolute -right-1 -top-1 flex min-h-5 min-w-5 items-center justify-center rounded-full border-2 border-[var(--color-navbar)] bg-[var(--color-danger)] px-1 text-[9px] font-bold leading-none text-white">{unreadNotifications > 9 ? "9+" : unreadNotifications}</span>}
          </button>

          {notificationOpen && (
            <div className="absolute right-0 top-12 z-50 w-[min(90vw,22rem)] overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-xl shadow-black/10">
              <div className="flex items-center justify-between gap-3 border-b border-[var(--color-border)] px-4 py-3">
                <h3 className="text-sm font-bold text-[var(--color-text-primary)]">
                  Notifications
                </h3>
                {unreadNotifications > 0 && <button type="button" onClick={markAllNotificationsRead} className="text-[10px] font-bold text-[var(--color-accent-dark)] hover:underline">Mark all read</button>}
              </div>

              {employeeNotifications.length ? <div className="max-h-80 space-y-1 overflow-y-auto p-2">{employeeNotifications.slice(0, 8).map((item) => <button type="button" key={item.id} onClick={() => markNotificationRead(item.id)} className={`flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-left transition hover:bg-[var(--color-surface-hover)] ${item.read ? "" : "bg-[var(--color-accent-light)]/60"}`}><span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${item.read ? "bg-[var(--color-border)]" : "bg-[var(--color-accent-dark)]"}`} /><span className="min-w-0 flex-1"><span className="block text-xs font-bold text-[var(--color-text-primary)]">{item.title}</span><span className="mt-1 block text-[11px] leading-4 text-[var(--color-text-secondary)]">{item.message}</span><span className="mt-1.5 block text-[10px] text-[var(--color-text-muted)]">{new Date(item.createdAt).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span></span></button>)}</div> : <div className="px-4 py-6 text-center"><Bell size={23} className="mx-auto text-[var(--color-text-light)]" /><p className="mt-2 text-xs text-[var(--color-text-secondary)]">No notifications yet</p></div>}
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="relative border-l border-[var(--color-border)] pl-3 sm:pl-5">
          <button
            onClick={() => {
              setProfileOpen(!profileOpen);
              setNotificationOpen(false);
            }}
            className="flex items-center gap-2.5 rounded-xl py-1.5 transition hover:bg-[var(--color-surface-hover)] sm:px-2"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-primary)] text-xs font-bold text-[var(--color-accent)]">
              {isEmployee ? employeeInitials : role === ROLES.HR ? "HR" : "SA"}
            </div>

            <div className="hidden text-left sm:block">
              <p className="text-[13px] font-bold text-[var(--color-text-primary)]">
                {currentUserLabel}
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-[var(--color-text-muted)]">
                {currentRoleLabel}
              </p>
            </div>

            <ChevronDown
              size={15}
              className={`hidden text-[var(--color-text-muted)] transition-transform sm:block ${
                profileOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {/* Profile Dropdown */}
          {profileOpen && (
            <div className="absolute right-0 top-14 z-50 w-56 overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-2 shadow-xl shadow-black/10">
              <div className="border-b border-[var(--color-border)] px-3 py-3">
                <p className="text-sm font-bold text-[var(--color-text-primary)]">
                  {currentUserLabel}
                </p>
                <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                  {currentRoleLabel}
                </p>
              </div>

              <div className="space-y-1 pt-2">
                <p className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                  Switch account
                </p>
                {Object.values(ROLES).map((availableRole) => {
                  const isSelected = availableRole === role;
                  return (
                    <button
                      key={availableRole}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => {
                        setRole(availableRole);
                        setProfileOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm transition ${
                        isSelected
                          ? "bg-[var(--color-accent-light)] font-semibold text-[var(--color-accent-dark)]"
                          : "text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text-primary)]"
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <ShieldCheck size={16} />
                        {ROLE_LABELS[availableRole]}
                      </span>
                      {isSelected && <Check size={15} />}
                    </button>
                  );
                })}

                {isEmployee && (
                  <div className="mt-2 border-t border-[var(--color-border)] px-3 pt-3">
                    <label htmlFor="employee-account" className="text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--color-text-muted)]">Demo employee account</label>
                    <select
                      id="employee-account"
                      value={activeEmployee?.employeeId || ""}
                      onChange={(event) => setActiveEmployeeId(event.target.value)}
                      className="mt-2 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2.5 text-xs font-semibold text-[var(--color-text-primary)] outline-none focus:border-[var(--color-accent-dark)] focus:ring-2 focus:ring-[var(--color-accent)]/20"
                    >
                      {employees.map((employee) => <option key={employee.employeeId} value={employee.employeeId}>{employee.name} ({employee.employeeId})</option>)}
                    </select>
                  </div>
                )}

                <button
                  onClick={() => setProfileOpen(false)}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text-primary)]"
                >
                  <UserRound size={17} />
                  My Profile
                </button>

                {hasPermission(role, PERMISSIONS.SETTINGS_VIEW) && (
                  <Link
                    to="/settings"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text-primary)]"
                  >
                    <Settings size={17} />
                    Settings
                  </Link>
                )}

                <button
                  onClick={() => setProfileOpen(false)}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-[var(--color-danger)] transition hover:bg-[var(--color-danger-bg)]"
                >
                  <LogOut size={17} />
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
