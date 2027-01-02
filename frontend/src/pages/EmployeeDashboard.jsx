import { PhaseBadge } from "../components/attendance/AttendanceState";
import { RecordDetails } from "../components/attendance/AttendanceDialogs";
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, CalendarCheck, CalendarDays, Clock3, Hourglass, Users, WalletCards } from "lucide-react";
import { ActiveProjects, MyTasks, UpcomingHolidays } from "../components/dashboard/EmployeeWork";
import PendingLeaveApprovals from "../components/dashboard/PendingLeaveApprovals";
import { useWorkspace } from "../context/WorkspaceContext";
import { useRecentAttendanceQuery, useSelfHistoryQuery } from "../services/attendanceApi";
import { useLeaveBalancesQuery, useLeaveRequestsQuery } from "../services/leaveApi";
import { hasPermission, PERMISSIONS, ROLES } from "../auth/permissions";
import { duration, leaveDays } from "../services/attendanceRecords";
import { officeDate } from "../services/attendanceData";
import Unavailable from "../components/Unavailable";

const attendanceStatusStyles = {
  Holiday: "bg-indigo-50 text-indigo-800",
  "Short Day": "bg-teal-50 text-teal-800",
  "In Progress": "bg-amber-50 text-amber-800",
  Leave: "bg-violet-100 text-violet-800",
  Present: "bg-[var(--color-success-bg)] text-[var(--color-success)]",
  Late: "bg-[var(--color-warning-bg)] text-[var(--color-warning)]",
  Absent: "bg-[var(--color-danger-bg)] text-[var(--color-danger)]",
  "On Leave": "bg-[var(--color-info-bg)] text-[var(--color-info)]",
};

function formatDate(value, options = { day: "numeric", month: "short" }) {
  if (!value) return "Not set";
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", options);
}

function MyLeaveOverview({ userId, year }) {
  const options = { refetchOnMountOrArgChange: true };
  const balances = useLeaveBalancesQuery({ own: true, userId, year }, options);
  const requests = useLeaveRequestsQuery({ own: true, userId, page: 1, filters: { status: "PENDING" } }, options);
  const items = balances.currentData?.balances || [];
  const pending = requests.currentData?.meta.total;
  return <section className="workspace-panel flex flex-col gap-4">
    <h2 className="directory-title"><WalletCards />My leave <span className="ml-auto rounded-full bg-[var(--color-accent-light)] px-3 py-1 text-xs">{year}</span></h2>
    <div className="flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-3 text-sm font-medium text-amber-900">
      <Clock3 size={16} />Pending requests
      {requests.error ? <button className="ml-auto underline" onClick={requests.refetch}>Retry</button> : <strong className="ml-auto text-lg">{pending ?? "?"}</strong>}
    </div>
    {!requests.error && requests.currentData?.data.slice(0, 3).map(request =>
      <div className="flex flex-wrap justify-between gap-2 text-xs" key={request.id}>
        <strong>{request.leaveType.name}</strong>
        <span>{formatDate(request.from)}{request.to !== request.from && " - " + formatDate(request.to)}</span>
      </div>)}
    {balances.error ? <p role="alert">Balances unavailable. <button className="underline" onClick={balances.refetch}>Retry</button></p>
      : !balances.currentData ? <p role="status">Loading balances...</p>
      : !items.length ? <p className="text-sm">No paid leave allocated for {year}.</p>
      : <ul className="space-y-4">
        {items.map(({ leaveType, allocated, available, used, pending }) =>
          <li key={leaveType.id}>
            <div className="flex flex-wrap items-baseline justify-between gap-1 text-sm">
              <strong className="[overflow-wrap:anywhere]">{leaveType.name}</strong>
              <span className="text-xs text-[var(--color-text-secondary)]"><strong className="text-base text-emerald-800">{available}</strong> of {allocated} days left</span>
            </div>
            <div className="my-2 h-1.5 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
              <div className="h-full rounded-full bg-emerald-600" style={{ width: (allocated > 0 ? Math.max(0, Math.min(100, available * 100 / allocated)) : 0) + "%" }} />
            </div>
            <p className="text-xs text-[var(--color-text-secondary)]">{used} used &middot; {pending} pending</p>
          </li>)}
      </ul>}
    <Link to="/employee/leave-request" className="mt-auto flex items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-3 text-sm font-semibold text-[var(--color-accent)]">
      My requests and balances <ArrowUpRight size={16} />
    </Link>
  </section>;
}

function AttendanceEntry({ record, onView, today, timezone }) {
  const shift = record.shift;
  return <button type="button" onClick={() => onView(record.id)}
    className={"w-full rounded-2xl border p-4 text-left transition hover:border-[var(--color-accent-dark)] " +
      (today ? "border-[var(--color-accent)] bg-[var(--color-accent-light)]" : "border-[var(--color-border)] bg-white")}>
    <span className="flex flex-wrap items-center gap-2">
      <strong className="mr-auto text-sm">{today && "Today - "}{formatDate(record.date, { weekday: "short", day: "numeric", month: "short", year: "numeric" })}</strong>
      <span className={"rounded-full px-2.5 py-1 text-xs font-semibold " + (attendanceStatusStyles[record.status] || "bg-slate-100 text-slate-700")}>{record.status}</span>
      <PhaseBadge row={record} /><ArrowUpRight size={16} aria-hidden="true" />
    </span>
    {today && shift && <span className="mt-2 block text-xs font-semibold">
      {shift.name} &middot; {shift.startTime} &ndash; {shift.endTime}{shift.crossesMidnight && " (next day)"} &middot; {timezone}
    </span>}
    {record.leave && <span className="mt-2 block text-xs">{record.leave}</span>}
    <span className="mt-3 grid grid-cols-2 gap-3 border-t border-[var(--color-border)] pt-3 sm:grid-cols-4">
      {[["Check-in", record.checkIn], ["Last punch", record.lastPunchTime], ["Check-out", record.checkOut], ["Worked", record.workingHours]].map(([label, value]) =>
        <span key={label} className="text-xs text-[var(--color-text-secondary)]">{label}
          <strong className="mt-1 block text-sm tabular-nums text-[var(--color-text-primary)]">{value || "--:--"}</strong>
        </span>)}
    </span>
  </button>;
}

export default function EmployeeDashboard() {
  const { timezone, role, user, employee, employeeLoading, retryEmployee } = useWorkspace();
  const [detailId, setDetailId] = useState(null);
  const date = officeDate(timezone);
  const today = formatDate(date, { day: "numeric", month: "long", year: "numeric" });
  const options = { skip: !employee, refetchOnMountOrArgChange: true };
  const recent = useRecentAttendanceQuery({ userId: user.id, today: date }, options);
  const monthly = useSelfHistoryQuery({ userId: user.id, month: date.slice(0, 7) }, options);
  if (employeeLoading) return <p role="status">Loading your workspace...</p>;
  if (!employee) return <Unavailable title={user.fullName}>Personal attendance is unavailable. <button className="underline" onClick={retryEmployee}>Retry</button></Unavailable>;
  const employeeAttendance = recent.error ? [] : recent.currentData || [];
  const attendanceMessage = recent.error ? "Attendance unavailable" : recent.isLoading ? "Loading..." : "No attendance recorded yet";
  const summary = monthly.error ? null : monthly.currentData?.summary;
  const state = monthly.error ? "Unavailable" : "Loading...";
  const initials = employee.fullName.split(" ").map(part => part[0]).join("").slice(0, 2).toUpperCase();
  const canViewLeave = hasPermission(role, PERMISSIONS.EMPLOYEE_SELF_LEAVES_VIEW);
  const current = employeeAttendance.find(record => record.date === date);
  const previous = employeeAttendance.filter(record => record.date !== date);
  const stats = [
    { label: "Hours worked", value: summary ? duration(summary.workedMinutes) : state, detail: "Finalized days this month", icon: Hourglass, tone: "bg-amber-100 text-amber-800" },
    { label: "Present days", value: summary?.presentDays ?? state, detail: "This month, including half and short days", icon: CalendarCheck, tone: "bg-[var(--color-success-bg)] text-[var(--color-success)]" },
    { label: "Late arrivals", value: summary?.lateDays ?? state, detail: "Finalized days this month", icon: Clock3, tone: "bg-[var(--color-warning-bg)] text-[var(--color-warning)]" },
    { label: "Leave days", value: summary ? leaveDays(summary) : state, detail: "Full days this month", icon: CalendarDays, tone: "bg-violet-100 text-violet-800" },
    { label: "Absent days", value: summary?.counts.ABSENT ?? state, detail: "This month", icon: Users, tone: "bg-[var(--color-info-bg)] text-[var(--color-info)]" },
  ];
  return (
    <div className="space-y-5">
      {detailId && <RecordDetails collection="attendance/me" id={detailId} onClose={() => setDetailId(null)} />}
      <section className="page-hero page-hero-custom">
        <div className="relative flex flex-wrap items-center justify-between gap-5">
          <div className="flex min-w-0 items-center gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary)] text-sm font-bold text-[var(--color-accent)] shadow-sm">{initials}</div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-accent-dark)]">My workspace</p>
              <h1 className="mt-1 truncate text-2xl font-semibold tracking-tight text-[var(--color-text-primary)] sm:text-3xl">Hello, {employee.fullName.split(" ")[0]}</h1>
              <p className="mt-1 text-xs text-[var(--color-text-secondary)]">{[employee.designation?.name, employee.department?.name, employee.employeeCode].filter(Boolean).join(" / ")}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]/80 px-3.5 py-2.5 text-xs font-semibold text-[var(--color-text-secondary)]"><CalendarDays size={15} className="text-[var(--color-accent-dark)]" />{today}</div>
        </div>
      </section>
      {current && <AttendanceEntry record={current} today timezone={timezone} onView={setDetailId} />}
      {role === ROLES.MANAGER && <PendingLeaveApprovals />}

      <section>
        <h2 className="mb-3 text-base font-bold">{formatDate(date, { month: "long", year: "numeric" })} overview</h2>
        <div className="stats-grid grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-1.5 sm:gap-3">
        {stats.map(({ label, value, detail, icon: Icon, tone }) =>
          <article key={label} className="min-w-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-1 py-2 text-center shadow-sm sm:rounded-2xl sm:p-4 sm:text-left">
            <div className="stat-label flex flex-col-reverse items-center gap-1 text-[11px] font-semibold sm:flex-row sm:justify-between sm:gap-0 sm:text-xs">{label}<span className={"lg:hidden rounded-lg p-1 sm:rounded-xl sm:p-2 " + tone}><Icon className="size-3.5 sm:size-[17px]" /></span></div>
            <p className={"stat-value " + (summary != null ? "text-lg font-bold sm:text-xl" : "break-words text-[11px] font-bold sm:text-xl")}>{value}</p>
            <p title={detail} className="stat-detail sr-only sm:not-sr-only sm:mt-1 sm:text-xs sm:text-[var(--color-text-muted)]">{detail}</p>
          </article>)}
        </div>
      </section>
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(20rem,1fr)]">
        <div className="min-w-0 space-y-5">
          {hasPermission(role, PERMISSIONS.EMPLOYEE_SELF_TASKS_VIEW) && <MyTasks date={date} />}
          <section className="workspace-panel space-y-4">
            <header className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="directory-title"><Clock3 />Recent attendance</h2>
              <Link to="/employee/self-history" className="inline-flex items-center gap-1 rounded-xl border border-[var(--color-border)] bg-white px-3 py-2 text-xs font-semibold hover:bg-[var(--color-accent-light)]">
                View self history <ArrowUpRight size={15} />
              </Link>
            </header>
            <p className="text-xs text-[var(--color-text-secondary)]">Times in {timezone}. Select a day to view shift and punch details.</p>
            {previous.length ? <div className="space-y-3">
              {previous.map(record => <AttendanceEntry key={record.id} record={record} onView={setDetailId} />)}
            </div> : <p className="rounded-xl bg-[var(--color-surface-secondary)] px-3 py-4 text-sm">{current ? "No earlier attendance records." : attendanceMessage}
              {recent.error && <button className="ml-2 underline" onClick={recent.refetch}>Retry</button>}</p>}
          </section>
        </div>
        <div className="min-w-0 space-y-5">
          {hasPermission(role, PERMISSIONS.PROJECTS_VIEW) && <ActiveProjects />}
          {hasPermission(role, PERMISSIONS.HOLIDAYS_VIEW) && <UpcomingHolidays date={date} />}
          {canViewLeave && <MyLeaveOverview userId={user.id} year={Number(date.slice(0, 4))} />}
        </div>
      </div>
    </div>
  );
}
