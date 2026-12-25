import {
  CalendarDays,
  Download,
  ArrowUpRight,
  Users,
  Clock3,
  Activity,
} from "lucide-react";
import { useWorkspace } from "../context/WorkspaceContext";
import { PERMISSIONS, ROLES, hasPermission } from "../auth/permissions";

import StatCard from "../components/dashboard/StatCard";
import AttendanceChart from "../components/dashboard/AttendanceChart";
import AttendanceSummary from "../components/dashboard/AttendanceSummary";
import AttendanceTable from "../components/dashboard/AttendanceTable";
import PendingLeaveApprovals from "../components/dashboard/PendingLeaveApprovals";
import RecentActivity from "../components/dashboard/RecentActivity";
import EmployeeDashboard from "./EmployeeDashboard";
import { Link } from "react-router-dom";

function Dashboard() {
  const { employees, departments, role } = useWorkspace();
  const isHr = role === ROLES.HR;
  const canExportReports = hasPermission(role, PERMISSIONS.REPORTS_EXPORT);
  const canViewLeaves = hasPermission(role, PERMISSIONS.LEAVES_VIEW);
  if (role === ROLES.EMPLOYEE) return <EmployeeDashboard />;
  const dashboardStats = [
    { id: "employees", title: "Total Employees", value: employees.length, change: "Open", description: "Browse employee records", color: "blue", href: "/employees" },
    { id: "active", title: "Active Employees", value: employees.filter((employee) => employee.status === "Active").length, change: "Open", description: "Currently active in the workspace", color: "green", href: "/employees" },
    { id: "departments", title: "Departments", value: departments.length, change: isHr ? "View" : "Manage", description: "Teams in your organization", color: "purple", href: isHr ? "/employees" : "/settings" },
    { id: "inactive", title: "Inactive Employees", value: employees.filter((employee) => employee.status === "Inactive").length, change: "Open", description: "Review inactive records", color: "red", href: "/employees" },
  ];

  const today = new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="space-y-9">

      {/* Welcome Header */}
      <section className="relative overflow-hidden rounded-[26px] border border-[var(--color-border)] bg-gradient-to-br from-[var(--color-surface)] via-[var(--color-surface-secondary)] to-[var(--color-accent-light)] p-6 sm:p-8 lg:p-9">

        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-[var(--color-accent)]/20 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 right-1/3 h-40 w-40 rounded-full bg-white/70 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-7 lg:flex-row lg:items-end">

          <div className="max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)]/70 px-3 py-1.5 text-[11px] font-semibold text-[var(--color-text-secondary)]">
              <span className="h-2 w-2 rounded-full bg-[var(--color-accent-dark)]" />
              {isHr ? "HR WORKSPACE" : "WORKSPACE OVERVIEW"}
            </div>

            <h1 className="text-3xl font-medium tracking-tight text-[var(--color-text-primary)] sm:text-4xl lg:text-[42px]">
              {isHr ? "Welcome back, HR" : "Welcome back, Admin"}
            </h1>

            <p className="mt-3 max-w-lg text-sm leading-6 text-[var(--color-text-secondary)]">
              {isHr
                ? "Here’s your people operations overview. Review employee records, attendance, tasks and leave activity from one place."
                : "Here's what's happening with your organization. Manage your workforce, monitor attendance and keep your payroll operations running smoothly."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]/80 px-4 py-3 text-xs font-semibold text-[var(--color-text-secondary)]">
              <CalendarDays
                size={17}
                className="text-[var(--color-accent-dark)]"
              />
              {today}
            </div>

            {canExportReports && <button
              type="button"
              onClick={() => (window.location.href = "/reports")}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 py-3 text-xs font-semibold text-[var(--color-accent)] shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-[var(--color-primary-hover)] hover:shadow-lg"
            >
              <Download size={16} />
              Export Report
            </button>}
          </div>

        </div>
      </section>

      {/* Organization Statistics */}
      <section>

        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="mb-1 text-[10px] font-bold uppercase tracking-[1.8px] text-[var(--color-text-light)]">
              At a glance
            </p>

            <h2 className="text-xl font-semibold tracking-tight text-[var(--color-text-primary)]">
              {isHr ? "People Operations Overview" : "Organization Overview"}
            </h2>

            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              {isHr ? "Employee and department information at a glance." : "Your workforce statistics and key numbers."}
            </p>
          </div>

          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[var(--color-surface-secondary)] px-3 py-1.5 text-[10px] font-semibold text-[var(--color-text-secondary)]">
            <Activity size={13} />
            Dashboard Summary
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {dashboardStats.map((stat) => (
            <StatCard key={stat.id} stat={stat} />
          ))}
        </div>

      </section>

      {/* Attendance Analytics */}
      <section>

        <div className="mb-5">
          <p className="mb-1 text-[10px] font-bold uppercase tracking-[1.8px] text-[var(--color-text-light)]">
            Workforce insights
          </p>

          <h2 className="text-xl font-semibold tracking-tight text-[var(--color-text-primary)]">
            Attendance Analytics
          </h2>

          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
            Monitor attendance trends and today's workforce status.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <div className="min-w-0 xl:col-span-2">
            <AttendanceChart />
          </div>

          <div className="min-w-0">
            <AttendanceSummary />
          </div>
        </div>

      </section>

      {/* Attendance Records */}
      <section>

        <div className="mb-5">
          <p className="mb-1 text-[10px] font-bold uppercase tracking-[1.8px] text-[var(--color-text-light)]">
            Employee records
          </p>

          <h2 className="text-xl font-semibold tracking-tight text-[var(--color-text-primary)]">
            Attendance Records
          </h2>

          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
            Recent employee attendance information.
          </p>
        </div>

        <AttendanceTable />

      </section>

      {canViewLeaves && <section>
        <div className="mb-5">
          <p className="mb-1 text-[10px] font-bold uppercase tracking-[1.8px] text-[var(--color-text-light)]">
            Leave requests
          </p>
          <h2 className="text-xl font-semibold tracking-tight text-[var(--color-text-primary)]">
            Pending Leave Approvals
          </h2>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
            Leave requests waiting for HR review.
          </p>
        </div>
        <PendingLeaveApprovals />
      </section>}

      {/* Activity and Workforce */}
      <section>

        <div className="mb-5">
          <p className="mb-1 text-[10px] font-bold uppercase tracking-[1.8px] text-[var(--color-text-light)]">
            What's happening
          </p>

          <h2 className="text-xl font-semibold tracking-tight text-[var(--color-text-primary)]">
            Activity & Workforce
          </h2>

          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
            Stay updated with recent activities and team performance.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

          <RecentActivity />

          {/* Workforce Overview Card */}
          <div className="group relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-[24px] border border-[var(--color-border)] bg-gradient-to-br from-[var(--color-surface)] via-[var(--color-surface-secondary)] to-[var(--color-accent-light)] p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-black/[0.04] sm:p-7">

            <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full border-[30px] border-[var(--color-accent)]/10" />
            <div className="pointer-events-none absolute -bottom-20 -left-16 h-52 w-52 rounded-full border-[35px] border-[var(--color-accent)]/10" />

            <div className="relative">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--color-primary)] text-[var(--color-accent)] transition-transform duration-300 group-hover:scale-105">
                <Users size={21} />
              </div>

              <p className="mt-5 text-xs font-semibold uppercase tracking-[1.5px] text-[var(--color-accent-dark)]">
                Workforce Overview
              </p>

              <h3 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--color-text-primary)] sm:text-3xl">
                Your team, at a glance.
              </h3>

              <p className="mt-3 max-w-md text-sm leading-6 text-[var(--color-text-secondary)]">
                {isHr
                  ? "Review attendance, employee updates and team activity from one place."
                  : "Monitor employee attendance, manage workforce activity and keep your payroll operations organized from one place."}
              </p>
            </div>

            <div className="relative mt-8">

              <div className="mb-3 flex items-center justify-between text-sm">
                <span className="text-[var(--color-text-secondary)]">
                  Today's attendance rate
                </span>

                <span className="font-bold text-[var(--color-text-primary)]">
                  87.2%
                </span>
              </div>

              <div className="h-2.5 overflow-hidden rounded-full bg-[var(--color-border)]">
                <div className="h-full w-[87.2%] rounded-full bg-[var(--color-accent)] transition-all duration-700" />
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[var(--color-border)] pt-4">
                <div className="flex items-center gap-2 text-xs text-[var(--color-text-secondary)]">
                  <Clock3 size={15} />
                  Daily workforce summary
                </div>

                <Link
                  to="/attendance"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[var(--color-text-primary)] transition hover:text-[var(--color-accent-dark)]"
                >
                  View Details
                  <ArrowUpRight size={14} />
                </Link>
              </div>

            </div>
          </div>

        </div>
      </section>

    </div>
  );
}

export default Dashboard;
