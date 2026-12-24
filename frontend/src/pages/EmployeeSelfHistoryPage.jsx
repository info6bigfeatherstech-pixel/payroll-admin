import { useState } from "react";
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Clock3 } from "lucide-react";
import { useWorkspace } from "../context/WorkspaceContext";

const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const dateLabel = (value, options = { day: "numeric", month: "short", year: "numeric" }) => value ? new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", options) : "Not recorded";
const shiftMonth = (value, offset) => { const [year, month] = value.split("-").map(Number); const date = new Date(year, month - 1 + offset, 1); return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`; };
const statusSurfaces = { Present: "bg-[var(--color-success-bg)] text-[var(--color-success)]", Late: "bg-[var(--color-warning-bg)] text-[var(--color-warning)]", Absent: "bg-[var(--color-danger-bg)] text-[var(--color-danger)]", "On Leave": "bg-[var(--color-info-bg)] text-[var(--color-info)]", Leave: "bg-slate-100 text-slate-700" };
const statusCellStyles = { Present: "border-emerald-200 bg-emerald-100 text-emerald-800", Late: "border-amber-200 bg-amber-100 text-amber-800", Absent: "border-rose-200 bg-rose-100 text-rose-800", "On Leave": "border-blue-200 bg-blue-100 text-blue-800", Leave: "border-slate-200 bg-slate-100 text-slate-700" };
const statusDotStyles = { Present: "bg-emerald-500", Late: "bg-amber-500", Absent: "bg-rose-500", Leave: "bg-slate-500" };

export default function EmployeeSelfHistoryPage() {
  const { employees, attendance, leaves, activeEmployeeId } = useWorkspace();
  const employee = employees.find((item) => item.employeeId === activeEmployeeId) || employees[0];
  const currentDate = new Date();
  const currentMonth = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, "0")}`;
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [selectedDay, setSelectedDay] = useState(null);

  if (!employee) return <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center text-sm text-[var(--color-text-muted)]">No employee account is connected yet.</section>;

  const [year, month] = selectedMonth.split("-").map(Number);
  const monthStart = `${selectedMonth}-01`;
  const lastDay = new Date(year, month, 0).getDate();
  const monthEnd = `${selectedMonth}-${String(lastDay).padStart(2, "0")}`;
  const firstWeekday = new Date(year, month - 1, 1).getDay();
  const monthAttendance = attendance.filter((record) => record.employeeId === employee.employeeId && record.date >= monthStart && record.date <= monthEnd).sort((a, b) => a.date.localeCompare(b.date));
  const monthLeaves = leaves.filter((leave) => leave.employeeId === employee.employeeId && leave.fromDate <= monthEnd && leave.toDate >= monthStart).sort((a, b) => a.fromDate.localeCompare(b.fromDate));
  const attendanceByDay = new Map(monthAttendance.map((record) => [Number(record.date.slice(-2)), record]));
  const leaveByDay = new Map();
  monthLeaves.forEach((leave) => {
    const cursor = new Date(`${leave.fromDate}T00:00:00`), end = new Date(`${leave.toDate}T00:00:00`);
    while (cursor <= end) {
      if (cursor.getFullYear() === year && cursor.getMonth() === month - 1) leaveByDay.set(cursor.getDate(), leave);
      cursor.setDate(cursor.getDate() + 1);
    }
  });
  const presentCount = monthAttendance.filter((record) => record.status === "Present").length;
  const lateCount = monthAttendance.filter((record) => record.status === "Late").length;
  const absentCount = monthAttendance.filter((record) => record.status === "Absent").length;
  const leaveDayCount = leaveByDay.size;
  const historyStart = [employee.joiningDate, ...attendance.filter((record) => record.employeeId === employee.employeeId).map((record) => record.date), ...leaves.filter((leave) => leave.employeeId === employee.employeeId).map((leave) => leave.fromDate)].filter(Boolean).sort()[0]?.slice(0, 7) || currentMonth;
  const monthOptions = [];
  for (let cursor = new Date(`${historyStart}-01T00:00:00`), end = new Date(`${currentMonth}-01T00:00:00`); cursor <= end; cursor.setMonth(cursor.getMonth() + 1)) monthOptions.push(`${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}`);
  const monthLabel = `${months[month - 1]} ${year}`;
  const selectedRecord = selectedDay ? attendanceByDay.get(selectedDay) : null;
  const selectedLeave = selectedDay ? leaveByDay.get(selectedDay) : null;
  const gridLength = Math.ceil((firstWeekday + lastDay) / 7) * 7;
  const calendarDays = Array.from({ length: gridLength }, (_, index) => {
    const date = new Date(year, month - 1, index - firstWeekday + 1);
    const inMonth = date.getMonth() === month - 1;
    const day = date.getDate();
    return { index, date, day, inMonth, record: inMonth ? attendanceByDay.get(day) : null, leave: inMonth ? leaveByDay.get(day) : null };
  });
  const moveMonth = (offset) => {
    const next = shiftMonth(selectedMonth, offset);
    if (monthOptions.includes(next)) setSelectedMonth(next);
    setSelectedDay(null);
  };
  const initials = employee.name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();

  return <div className="space-y-7">
    <section className="relative overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-sm sm:p-8"><div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-[var(--color-accent-light)]/70 blur-3xl" /><div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center"><div><div className="mb-3 flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-[var(--color-accent-dark)]" /><span className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--color-accent-dark)]">Employee Workspace</span></div><h1 className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)] sm:text-3xl">Self History</h1><p className="mt-2 max-w-xl text-sm leading-6 text-[var(--color-text-secondary)]">Browse your monthly attendance and leave records.</p></div><div className="flex items-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-4 py-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-primary)] text-xs font-bold text-[var(--color-accent)]">{initials}</span><div><p className="text-xs font-bold text-[var(--color-text-primary)]">{employee.name}</p><p className="mt-1 text-[10px] text-[var(--color-text-muted)]">{employee.employeeId} · {employee.department}</p></div></div></div></section>

    <section className="flex flex-col gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]">
          <CalendarDays size={18} />
        </span>
        <div className="min-w-0">
          <h2 className="text-sm font-bold text-[var(--color-text-primary)]">Monthly history</h2>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">Browse your records month by month</p>
        </div>
      </div>
      <div className="flex w-full min-w-0 items-center gap-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-1 sm:w-auto sm:gap-2">
        <button type="button" disabled={selectedMonth <= monthOptions[0]} onClick={() => moveMonth(-1)} aria-label="Previous month" className="shrink-0 rounded-lg p-1.5 text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)] disabled:opacity-35 sm:p-2">
          <ChevronLeft size={17} />
        </button>
        <div className="relative min-w-0 flex-1 sm:flex-none">
          <select value={selectedMonth} onChange={(event) => { setSelectedMonth(event.target.value); setSelectedDay(null); }} aria-label="Select history month" className="w-full min-w-0 appearance-none rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] py-2 pl-2 pr-7 text-xs font-bold text-[var(--color-text-primary)] outline-none focus:border-[var(--color-accent-dark)] sm:w-auto sm:pl-3 sm:pr-9 sm:text-sm">
            {monthOptions.map((option) => {
              const [optionYear, optionMonth] = option.split("-").map(Number);
              return <option key={option} value={option}>{months[optionMonth - 1]} {optionYear}</option>;
            })}
          </select>
          <ChevronDown size={15} className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] sm:right-3" />
        </div>
        <button type="button" disabled={selectedMonth >= currentMonth} onClick={() => moveMonth(1)} aria-label="Next month" className="shrink-0 rounded-lg p-1.5 text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)] disabled:opacity-35 sm:p-2">
          <ChevronRight size={17} />
        </button>
        <button type="button" aria-label="Go to current month" disabled={selectedMonth === currentMonth} onClick={() => { setSelectedMonth(currentMonth); setSelectedDay(null); }} className="shrink-0 whitespace-nowrap rounded-lg px-1.5 py-2 text-[9px] font-bold text-[var(--color-accent-dark)] hover:bg-[var(--color-surface)] disabled:opacity-40 sm:px-2 sm:text-xs">
          <span className="sm:hidden">Today</span>
          <span className="hidden sm:inline">This month</span>
        </button>
      </div>
    </section>

    <section className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
      {[
        { label: "Attendance", value: monthAttendance.length, tone: "text-[var(--color-text-primary)]" },
        { label: "Present", value: presentCount, tone: "text-[var(--color-success)]" },
        { label: "Late", value: lateCount, tone: "text-[var(--color-warning)]" },
        { label: "Absent", value: absentCount, tone: "text-[var(--color-danger)]" },
        { label: "Leave days", value: leaveDayCount, tone: "text-[var(--color-info)]" },
      ].map((item) => (
        <article key={item.label} className="min-w-0 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 shadow-sm">
          <p className="truncate text-[9px] font-bold uppercase tracking-wide text-[var(--color-text-muted)]">{item.label}</p>
          <p className={`mt-1 text-lg font-bold ${item.tone}`}>{item.value}</p>
          <p className="mt-0.5 truncate text-[9px] text-[var(--color-text-muted)]">{monthLabel}</p>
        </article>
      ))}
    </section>

    <div className="grid items-start gap-4 xl:grid-cols-10">
      <section className="min-w-0 overflow-visible rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:p-5 xl:col-span-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-info-bg)] text-[var(--color-info)]"><CalendarDays size={18} /></span>
            <div>
              <h2 className="text-sm font-bold text-[var(--color-text-primary)]">Attendance calendar</h2>
              <p className="mt-1 text-[10px] text-[var(--color-text-muted)] sm:text-xs">{presentCount} present · {lateCount} late · {absentCount} absent · {leaveDayCount} leave days</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold text-[var(--color-text-secondary)]">
            {["Present", "Late", "Absent", "Leave"].map((status) => (
              <span key={status} className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 ${statusSurfaces[status]}`}>
                <span className={`h-2 w-2 rounded-full ${statusDotStyles[status]}`} />
                {status}
              </span>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-7 gap-1 rounded-xl bg-[var(--color-surface-secondary)]/70 p-1 sm:gap-1.5 sm:p-2">
          {weekdays.map((day) => (
            <div key={day} className="py-2 text-center text-[9px] font-bold uppercase tracking-[0.08em] text-[var(--color-text-muted)] sm:text-[10px]">{day}</div>
          ))}
          {calendarDays.map(({ index, day, inMonth, record, leave }) => {
            const rowIndex = Math.floor(index / 7);
            const finalWeek = Math.ceil((firstWeekday + lastDay) / 7) - 1;
            const tooltipVertical = rowIndex < finalWeek ? "top-full mt-2" : "bottom-full mb-2";
            const weekday = index % 7;
            const tooltipHorizontal = weekday < 2 ? "left-0" : weekday > 4 ? "right-0" : "left-1/2 -translate-x-1/2";
            const selected = inMonth && selectedDay === day;
            const today = inMonth && selectedMonth === currentMonth && day === currentDate.getDate();
            const status = leave ? "Leave" : record?.status;
            return (
              <button
                type="button"
                key={`${index}-${day}`}
                disabled={!inMonth}
                aria-label={`${months[month - 1]} ${day}${leave ? `, leave ${leave.leaveType}` : record ? `, ${record.status}` : ", no attendance record"}`}
                onClick={() => setSelectedDay(day)}
                className="group relative flex aspect-square w-full items-center justify-center rounded-xl outline-none transition focus-visible:ring-2 focus-visible:ring-[var(--color-accent-dark)] disabled:cursor-default"
              >
                <span className={`relative flex h-full w-full items-center justify-center rounded-xl border text-[11px] font-semibold transition ${statusCellStyles[status] || "border-transparent bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)]"} ${!inMonth ? "text-[var(--color-text-muted)]/45" : ""} ${selected ? "ring-2 ring-offset-1 ring-[var(--color-accent-dark)]" : today ? "ring-2 ring-offset-1 ring-[var(--color-accent-dark)]/50" : ""}`}>
                  {day}
                </span>
                {(record || leave) && (
                  <span className={`pointer-events-none absolute ${tooltipVertical} ${tooltipHorizontal} z-30 hidden w-52 rounded-xl border p-3 text-left shadow-xl group-hover:block group-focus-visible:block ${statusSurfaces[leave ? "Leave" : record.status]}`}>
                    <span className="flex items-center justify-between gap-2 border-b border-current/15 pb-2 text-xs font-bold">
                      <span>{dateLabel(`${selectedMonth}-${String(day).padStart(2, "0")}`, { day: "numeric", month: "short" })}</span>
                      <span>{leave ? "Leave" : record.status}</span>
                    </span>
                    {leave && <span className="mt-2 block space-y-1 text-[10px] leading-4"><span className="block"><strong>{leave.leaveType}</strong> - {leave.status}</span><span className="block opacity-80">Reason: {leave.reason || "No reason provided"}</span></span>}
                    {record && !leave && <span className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[10px] leading-4"><span className="opacity-70">Check in</span><strong>{record.checkIn && record.checkIn !== "--" ? record.checkIn : "Not recorded"}</strong><span className="opacity-70">Check out</span><strong>{record.checkOut && record.checkOut !== "--" ? record.checkOut : "Not recorded"}</strong><span className="opacity-70">Hours</span><strong>{record.workingHours && record.workingHours !== "--" ? record.workingHours : "Not recorded"}</strong></span>}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {selectedDay && <div className={`mt-4 rounded-xl border p-3.5 ${selectedLeave ? statusSurfaces.Leave : selectedRecord ? statusSurfaces[selectedRecord.status] || "border-[var(--color-border)] bg-[var(--color-surface-secondary)] text-[var(--color-text-primary)]" : "border-[var(--color-border)] bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]"}`}>
          <p className="text-xs font-bold">{new Date(year, month - 1, selectedDay).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}{selectedLeave ? ` - Leave: ${selectedLeave.leaveType} (${selectedLeave.status})` : selectedRecord ? ` - ${selectedRecord.status}` : " - No attendance record"}</p>
          {selectedLeave && <p className="mt-1 text-[11px]">Reason: {selectedLeave.reason || "No reason provided"}</p>}
          {selectedRecord && !selectedLeave && <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[11px]"><span>Check in: <strong>{selectedRecord.checkIn && selectedRecord.checkIn !== "--" ? selectedRecord.checkIn : "Not recorded"}</strong></span><span>Check out: <strong>{selectedRecord.checkOut && selectedRecord.checkOut !== "--" ? selectedRecord.checkOut : "Not recorded"}</strong></span><span>Hours: <strong>{selectedRecord.workingHours && selectedRecord.workingHours !== "--" ? selectedRecord.workingHours : "Not recorded"}</strong></span></div>}
        </div>}
      {!monthAttendance.length && !monthLeaves.length && <p className="mt-3 text-center text-xs text-[var(--color-text-muted)]">No attendance or leave records for {monthLabel}.</p>}
    </section>

    <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2 xl:col-span-6 xl:h-[350px]"><section className="flex min-h-0 flex-col overflow-hidden xl:h-full rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm"><div className="flex items-center gap-3 border-b border-[var(--color-border)] p-4"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-success-bg)] text-[var(--color-success)]"><Clock3 size={16} /></span><div><h2 className="text-sm font-bold text-[var(--color-text-primary)]">Attendance history</h2><p className="mt-1 text-[10px] text-[var(--color-text-muted)]">{monthLabel}</p></div></div>{monthAttendance.length ? <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto p-3">{monthAttendance.map((record) => <article key={record.id} className="flex items-center justify-between gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2.5"><div><p className="text-[11px] font-bold text-[var(--color-text-primary)]">{dateLabel(record.date, { day: "numeric", month: "short" })}</p><p className="mt-1 text-[10px] text-[var(--color-text-muted)]">{record.checkIn || "No check-in"}{record.checkOut && record.checkOut !== "--" ? ` - ${record.checkOut}` : ""}</p></div><span className={`rounded-full px-2.5 py-1 text-[9px] font-bold ${statusSurfaces[record.status] || "bg-[var(--color-surface)] text-[var(--color-text-secondary)]"}`}>{record.status}</span></article>)}</div> : <p className="p-4 text-xs text-[var(--color-text-muted)]">No attendance records for this month.</p>}</section>
      <section className="flex min-h-0 flex-col overflow-hidden xl:h-full rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm"><div className="flex items-center gap-3 border-b border-[var(--color-border)] p-4"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-info-bg)] text-[var(--color-info)]"><CalendarDays size={16} /></span><div><h2 className="text-sm font-bold text-[var(--color-text-primary)]">Leave history</h2><p className="mt-1 text-[10px] text-[var(--color-text-muted)]">{monthLabel}</p></div></div>{monthLeaves.length ? <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto p-3">{monthLeaves.map((leave) => <article key={leave.id} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2.5"><div className="flex items-center justify-between gap-2"><p className="text-[11px] font-bold text-[var(--color-text-primary)]">{leave.leaveType}</p><span className={`rounded-full px-2 py-1 text-[9px] font-bold ${leave.status === "Approved" ? statusSurfaces.Leave : leave.status === "Rejected" ? statusSurfaces.Absent : statusSurfaces.Late}`}>{leave.status}</span></div><p className="mt-1.5 text-[10px] text-[var(--color-text-muted)]">{dateLabel(leave.fromDate, { day: "numeric", month: "short" })} - {dateLabel(leave.toDate, { day: "numeric", month: "short" })} · {leave.days} {leave.days === 1 ? "day" : "days"}</p>{leave.reason && <p className="mt-1 text-[10px] text-[var(--color-text-secondary)]">{leave.reason}</p>}</article>)}</div> : <p className="p-4 text-xs text-[var(--color-text-muted)]">No leave records for this month.</p>}</section></div></div>
  </div>;
}
