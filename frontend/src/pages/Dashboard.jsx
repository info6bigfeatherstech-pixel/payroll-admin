import { employeeListPath } from "../routes/employeeLinks";
import { useState } from "react";
import CompanyTimeBoundary from "../components/CompanyTimeBoundary";
import { Activity, ArrowRight, CalendarDays } from "lucide-react";
import { Link } from "react-router-dom";
import PendingLeaveApprovals from "../components/dashboard/PendingLeaveApprovals";
import { useWorkspace } from "../context/WorkspaceContext";
import { PERMISSIONS, ROLES, hasPermission } from "../auth/permissions";
import { useRecordsQuery } from "../services/workforce";
import { useGetDepartmentsQuery } from "../services/departmentApi";
import { useGetHolidaysQuery } from "../services/holidayApi";
import { officeDate, weekStart, weekDates } from "../services/attendanceData";
import StatCard from "../components/dashboard/StatCard";
import AttendanceChart from "../components/dashboard/AttendanceChart";
import AttendanceSummary from "../components/dashboard/AttendanceSummary";
import AttendanceTable from "../components/dashboard/AttendanceTable";
import EmployeeDashboard from "./EmployeeDashboard";

export default function Dashboard(props) {
  return <CompanyTimeBoundary><DashboardContent {...props} /></CompanyTimeBoundary>;
}

function DashboardContent() {
  const { role } = useWorkspace();
  return [ROLES.EMPLOYEE, ROLES.TEAM_LEAD, ROLES.MANAGER].includes(role) ? <EmployeeDashboard /> : <WorkforceDashboard />;
}

function WorkforceDashboard() {
  const { timezone, role, user } = useWorkspace();
  const isHr = role === ROLES.HR;
  const canViewReports = hasPermission(role, PERMISSIONS.REPORTS_VIEW);
  const options = { refetchOnMountOrArgChange: true };
  const params = { type: "TeamEmployee", page: 1, pageSize: 1 };
  const all = useRecordsQuery(params, options);
  const active = useRecordsQuery({ ...params, isActive: true }, options);
  const departments = useGetDepartmentsQuery({ page: 1, pageSize: 1 }, options);
  const total = all.data?.meta?.total;
  const activeCount = active.data?.meta?.total;
  const failed = all.isError || active.isError || departments.isError;
  const dashboardStats = [
    { id: "employees", title: "Total Employees", value: total, change: "Open", description: "Browse employee records", color: "blue", href: "/employees" },
    { id: "active", title: "Active Employees", value: activeCount, change: "Open", description: "Active employee records", color: "green", href: employeeListPath(true) },
    { id: "departments", title: "Departments", value: departments.data?.meta?.total, change: "View", description: "Departments in your organization", color: "purple", href: "/departments" },
    { id: "inactive", title: "Inactive Employees", value: total - activeCount, change: "Open", description: "Inactive employee records", color: "red", href: employeeListPath(false) },
  ];
  const date = officeDate(timezone);
  const [selectedDate, setSelectedDate] = useState("");
  const chartDate = selectedDate || date;
  // One calendar request covers both options in the weekly chart.
  const calendar = useGetHolidaysQuery({
    from: weekStart(chartDate, true),
    to: weekDates(weekStart(chartDate))[6],
  }, { skip: !hasPermission(role, PERMISSIONS.HOLIDAYS_VIEW) });
  const holidays = calendar.currentData || [];
  const selectedHoliday = holidays.find(item => item.date === chartDate);
  const today = new Date(date + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

  return (
    <div className="space-y-5">

      {/* Welcome Header */}
      <section className="page-hero page-hero-custom">

        <div className="relative flex flex-col justify-between gap-4 xl:flex-row xl:items-end">

          <div className="max-w-2xl">
            <div className="page-kicker">
              <span className="h-2 w-2 rounded-full bg-[var(--color-accent-dark)]" />
              {isHr ? "HR WORKSPACE" : "WORKSPACE OVERVIEW"}
            </div>

            <h1 className="text-2xl font-medium tracking-tight text-[var(--color-text-primary)] sm:text-4xl lg:text-[42px]">
              Welcome back, {user.firstName}
            </h1>

            <p className="mt-3 max-w-lg text-sm leading-6 text-[var(--color-text-secondary)]">
              Review employee records, departments, leave and attendance.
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

            {canViewReports && <Link
              to="/reports"
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 py-3 text-xs font-semibold text-[var(--color-accent)] shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-[var(--color-primary-hover)] hover:shadow-lg"
            >
              Go to Reports
              <ArrowRight size={16} aria-hidden="true" />
            </Link>}
          </div>

        </div>
      </section>

      {/* Organization Statistics */}
      <section className="workspace-panel">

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

        <div className="stats-grid grid grid-cols-2 gap-2 sm:gap-4 xl:grid-cols-4">
          {failed ? <p role="alert" className="col-span-full">Could not load workforce statistics. <button className="underline" onClick={() => { all.refetch(); active.refetch(); departments.refetch(); }}>Retry</button></p> : dashboardStats.some(stat => !Number.isFinite(stat.value)) ? <p role="status">Loading workforce...</p> : dashboardStats.map((stat) => (
            <StatCard key={stat.id} stat={stat} />
          ))}
        </div>

      </section>

      <PendingLeaveApprovals />

      {/* Attendance Analytics */}
      <section className="workspace-panel">

        <div className="mb-5">
          <p className="mb-1 text-[10px] font-bold uppercase tracking-[1.8px] text-[var(--color-text-light)]">
            Workforce insights
          </p>

          <h2 className="text-xl font-semibold tracking-tight text-[var(--color-text-primary)]">
            Attendance Analytics
          </h2>

          <label className="mt-2 flex flex-wrap items-center gap-2 text-sm">
            Attendance date
            <input type="date" max={date} value={chartDate} className="px-2"
              onChange={event => {
                if (event.target.validity.valid) setSelectedDate(event.target.value);
              }} />
            {chartDate !== date && <button className="text-[var(--color-accent-dark)]" onClick={() => setSelectedDate("")}>Today</button>}
          </label>
          {selectedHoliday && <p role="status" className="mt-3 inline-flex max-w-full items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-900">
            <CalendarDays size={16} className="shrink-0" />
            <span className="break-words">Holiday &middot; {selectedHoliday.name}</span>
          </p>}
          {calendar.isError && <p role="alert" className="mt-2 text-xs">Holiday calendar unavailable. <button className="underline" onClick={calendar.refetch}>Retry</button></p>}
        </div>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <div className="min-w-0 xl:col-span-2">
            <AttendanceChart holidays={holidays} key={chartDate} date={chartDate} today={date} />
          </div>

          <div className="min-w-0">
            <AttendanceSummary date={chartDate} today={date} />
          </div>
        </div>

      </section>

      <AttendanceTable date={date} />
    </div>
  );
}
