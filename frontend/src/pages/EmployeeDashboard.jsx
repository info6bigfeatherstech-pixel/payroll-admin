import { PersonalDay } from "../components/attendance/AttendanceState";
import { RecordDetails } from "../components/attendance/AttendanceDialogs";
import { useState } from "react";
import { Link } from "react-router-dom";
import { CalendarCheck, CalendarDays, Clock3, Users } from "lucide-react";
import PendingLeaveApprovals from "../components/dashboard/PendingLeaveApprovals";
import { useWorkspace } from "../context/WorkspaceContext";
import { useRecentAttendanceQuery, useSelfHistoryQuery } from "../services/attendanceApi";
import { ROLES } from "../auth/permissions";
import { leaveDays } from "../services/attendanceRecords";
import { officeDate } from "../services/attendanceData";
import Unavailable from "../components/Unavailable";

const attendanceStatusStyles = {
  Present: "bg-[var(--color-success-bg)] text-[var(--color-success)]",
  Late: "bg-[var(--color-warning-bg)] text-[var(--color-warning)]",
  Absent: "bg-[var(--color-danger-bg)] text-[var(--color-danger)]",
  "On Leave": "bg-[var(--color-info-bg)] text-[var(--color-info)]",
};

function formatDate(value, options = { day: "numeric", month: "short" }) {
  if (!value) return "Not set";
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", options);
}

export default function EmployeeDashboard() {
  const { role, user, employee, employeeLoading, retryEmployee } = useWorkspace();
  const [detailId, setDetailId] = useState(null);
  const date = officeDate();
  const today = formatDate(date, { day: "numeric", month: "long", year: "numeric" });
  const options = { skip: !employee, refetchOnMountOrArgChange: true, pollingInterval: 60000 };
  const recent = useRecentAttendanceQuery({ userId: user.id, today: date }, options);
  const monthly = useSelfHistoryQuery({ userId: user.id, month: date.slice(0, 7) }, options);
  if (employeeLoading) return <p role="status">Loading your workspace...</p>;
  if (!employee) return <Unavailable title={user.fullName}>Personal attendance is unavailable. <button className="underline" onClick={retryEmployee}>Retry</button></Unavailable>;
  const employeeAttendance = recent.error ? [] : recent.currentData || [];
  const attendanceMessage = recent.error ? "Attendance unavailable" : recent.isLoading ? "Loading..." : "No attendance recorded yet";
  const summary = monthly.error ? null : monthly.currentData?.summary;
  const state = monthly.error ? "Unavailable" : "Loading...";
  const initials = employee.fullName.split(" ").map(part => part[0]).join("").slice(0, 2).toUpperCase();
  const stats = [
    { label: "Present days", value: summary?.presentDays ?? state, detail: "This month, including half days", icon: CalendarCheck, tone: "bg-[var(--color-success-bg)] text-[var(--color-success)]" },
    { label: "Late arrivals", value: summary?.lateDays ?? state, detail: "Finalized days this month", icon: Clock3, tone: "bg-[var(--color-warning-bg)] text-[var(--color-warning)]" },
    { label: "Leave days", value: summary ? leaveDays(summary) : state, detail: "Full days this month", icon: CalendarDays, tone: "bg-violet-100 text-violet-800" },
    { label: "Absent days", value: summary?.counts.ABSENT ?? state, detail: "This month", icon: Users, tone: "bg-[var(--color-info-bg)] text-[var(--color-info)]" },
  ];
  return (
    <div className="space-y-5">
      {detailId && <RecordDetails collection="attendance/me" id={detailId} onClose={() => setDetailId(null)} />}
      <section className="relative overflow-hidden rounded-[24px] border border-[var(--color-border)] bg-gradient-to-br from-[var(--color-surface)] via-[var(--color-surface-secondary)] to-[var(--color-accent-light)] p-5 shadow-sm sm:p-7">
        <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full border-[28px] border-[var(--color-accent)]/10" />
        <div className="relative flex flex-wrap items-center justify-between gap-5">
          <div className="flex min-w-0 items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-primary)] text-sm font-bold text-[var(--color-accent)] shadow-sm">{initials}</div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-accent-dark)]">My workspace</p>
              <h1 className="mt-1 truncate text-2xl font-semibold tracking-tight text-[var(--color-text-primary)] sm:text-3xl">Hello, {employee.fullName.split(" ")[0]}</h1>
              <p className="mt-1 text-xs text-[var(--color-text-secondary)]">{[employee.department?.name, employee.employeeCode].filter(Boolean).join(" / ")}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]/80 px-3.5 py-2.5 text-xs font-semibold text-[var(--color-text-secondary)]"><CalendarDays size={15} className="text-[var(--color-accent-dark)]" />{today}</div>
        </div>
      </section>
      <Link className="inline-block text-sm font-semibold underline" to="/employee/leave-request">My leave requests and balances</Link>
      {role === ROLES.MANAGER && <PendingLeaveApprovals />}

      <section>
        <h2 className="mb-2 text-xs font-semibold text-[var(--color-text-secondary)] sm:hidden">This month</h2>
        <div className="stats-grid grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-3">
        {stats.map(({ label, value, detail, icon: Icon, tone }) =>
          <article key={label} className="min-w-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-1 py-2 text-center shadow-sm sm:rounded-2xl sm:p-4 sm:text-left">
            <div className="stat-label flex flex-col-reverse items-center gap-1 text-[11px] font-semibold sm:flex-row sm:justify-between sm:gap-0 sm:text-xs">{label}<span className={"lg:hidden rounded-lg p-1 sm:rounded-xl sm:p-2 " + tone}><Icon className="size-3.5 sm:size-[17px]" /></span></div>
            <p className={"stat-value " + (typeof value === "number" ? "text-lg font-bold sm:text-xl" : "break-words text-[11px] font-bold sm:text-xl")}>{value}</p>
            <p title={detail} className="stat-detail sr-only sm:not-sr-only sm:mt-1 sm:text-xs sm:text-[var(--color-text-muted)]">{detail}</p>
          </article>)}
        </div>
      </section>
        <article className="flex min-h-0 flex-col rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:p-5 ">
          <div className="mb-4 flex shrink-0 items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-success-bg)] text-[var(--color-success)]"><Clock3 size={18} /></span><div><h2 className="text-sm font-bold text-[var(--color-text-primary)]">Recent attendance</h2><p className="mt-0.5 text-xs text-[var(--color-text-muted)]">Your latest recorded days</p></div></div>
          {employeeAttendance.length ? <div className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
            {employeeAttendance.slice(0, 5).map((record) => <PersonalDay key={record.id}
              record={record} date={formatDate(record.date, { day: "numeric", month: "long", year: "numeric" })}
              tone={attendanceStatusStyles[record.status]} onView={setDetailId} />)}
          </div> : <p className="rounded-xl bg-[var(--color-surface-secondary)] px-3 py-4 text-xs text-[var(--color-text-muted)]">{attendanceMessage}</p>}
        <Link to="/employee/self-history" className="mt-4 text-sm font-semibold text-[var(--color-accent-dark)]">View self history</Link>
      </article>
    </div>
  );
}
