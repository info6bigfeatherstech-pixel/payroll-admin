import { logout } from "../../services/team";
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
} from "lucide-react";
import { PERMISSIONS, ROLE_LABELS, hasPermission } from "../../auth/permissions";
import { useWorkspace } from "../../context/WorkspaceContext";

function Navbar({ mobileOpen, setMobileOpen }) {
  const { role, user, company, isPlatformAdmin } = useWorkspace();
  const [profileOpen, setProfileOpen] = useState(false);
  const currentRoleLabel = ROLE_LABELS[role] ?? user.role.name;
  const currentUserLabel = user.fullName || user.email || currentRoleLabel;
  const employeeInitials = currentUserLabel.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  const workspace = currentRoleLabel + " Workspace";

  return (
    <header className="sticky top-0 z-30 flex h-[60px] items-center justify-between gap-2 sm:h-[76px] border-b border-[var(--color-border)] bg-[var(--color-navbar)]/95 px-4 backdrop-blur-xl sm:px-6 lg:px-8">

      {/* Left Section */}
      <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
        <button
          aria-label="Open navigation" aria-expanded={mobileOpen} aria-controls="workspace-navigation"
          onClick={() => { setProfileOpen(false); setMobileOpen(true); }}
          className="rounded-xl border border-[var(--color-border)] p-2 text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text-primary)] lg:hidden"
        >
          <Menu size={20} />
        </button>

        <div className="min-w-0">
          <h1 title={company?.name} className="truncate text-base font-bold tracking-tight text-[var(--color-text-primary)] sm:text-xl">
            {company?.name || workspace}
          </h1>
          {(company?.name || company?.code) && (
            <p className="mt-0.5 truncate text-xs font-medium text-[var(--color-text-muted)]" title={company.code}>
              {company.code && <span className="font-semibold">{company.code}</span>}
              {company.code && company.name && " · "}
              {company.name && workspace}
            </p>
          )}
        </div>
      </div>

      {/* Right Section */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-3 lg:gap-5">

        {/* Search */}
        {!isPlatformAdmin && (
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
        )}

        {isPlatformAdmin && <Link to="/platform/alerts" aria-label="Demo alerts" className="rounded-lg p-2 hover:bg-slate-100"><Bell size={19} /></Link>}
        {/* Profile */}
        <div className="relative border-l border-[var(--color-border)] pl-3 sm:pl-5">
          <button
            onClick={() => {
              setProfileOpen(!profileOpen);
            }}
            className="flex items-center gap-2.5 rounded-xl py-1.5 transition hover:bg-[var(--color-surface-hover)] sm:px-2"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-primary)] text-xs font-bold text-[var(--color-accent)]">
              {employeeInitials}
            </div>

            <div className="hidden max-w-36 truncate text-left sm:block">
              <p className="truncate text-[13px] font-bold text-[var(--color-text-primary)]">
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
            <div className="absolute right-0 top-14 z-50 max-h-[calc(100dvh-90px)] w-56 overflow-y-auto break-words rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-2 shadow-xl shadow-black/10">
              <div className="border-b border-[var(--color-border)] px-3 py-3">
                <p className="text-sm font-bold text-[var(--color-text-primary)]">
                  {currentUserLabel}
                </p>
                <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                  {currentRoleLabel}
                </p>
              </div>

              <div className="space-y-1 pt-2">
                <Link to="/account"
                  onClick={() => setProfileOpen(false)}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text-primary)]"
                >
                  <UserRound size={17} />
                  My Profile
                </Link>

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
                  onClick={logout}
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
