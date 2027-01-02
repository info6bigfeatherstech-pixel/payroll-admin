import MonthCard from "./MonthCard";
import PageHeader from "../PageHeader";
import { PersonalDay } from "./AttendanceState";
import { RecordDetails } from "./AttendanceDialogs";
import { duration, leaveDays } from "../../services/attendanceRecords";
import { officeDate } from "../../services/attendanceData";
import { useSelfHistoryQuery, useEmployeeHistoryQuery } from "../../services/attendanceApi";
import { useState } from "react";
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Clock3 } from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";

const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const dateLabel = (value, options = { day: "numeric", month: "short", year: "numeric" }) => value ? new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", options) : "Not recorded";
const shiftMonth = (value, offset) => { const [year, month] = value.split("-").map(Number); const date = new Date(year, month - 1 + offset, 1); return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`; };
const statusSurfaces = { Holiday: "bg-indigo-50 text-indigo-800", Leave: "bg-violet-50 text-violet-800", "Short Day": "bg-teal-50 text-teal-800", "Half Day": "bg-sky-50 text-sky-800", Present: "bg-[var(--color-success-bg)] text-[var(--color-success)]", Late: "bg-[var(--color-warning-bg)] text-[var(--color-warning)]", Absent: "bg-[var(--color-danger-bg)] text-[var(--color-danger)]" };
const statusCellStyles = { Holiday: "border-indigo-200 bg-indigo-100 text-indigo-800", Leave: "border-violet-200 bg-violet-100 text-violet-800", "Short Day": "border-teal-200 bg-teal-100 text-teal-800", "Half Day": "border-sky-200 bg-sky-100 text-sky-800", Present: "border-emerald-200 bg-emerald-100 text-emerald-800", Late: "border-amber-200 bg-amber-100 text-amber-800", Absent: "border-rose-200 bg-rose-100 text-rose-800" };
const statusDotStyles = { Holiday: "bg-indigo-500", Leave: "bg-violet-500", "Short Day": "bg-teal-500", "Half Day": "bg-sky-500", Present: "bg-emerald-500", Late: "bg-amber-500", Absent: "bg-rose-500" };

export default function MonthlyHistory({ subject, initialMonth, embedded = false }) {
  const { timezone, user } = useWorkspace();
  const currentDate = new Date(officeDate(timezone) + "T00:00:00");
  const currentMonth = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, "0")}`;
  const [selectedMonth, setSelectedMonth] = useState(initialMonth || currentMonth);
  const [detailId, setDetailId] = useState(null);
  const [selectedDay, setSelectedDay] = useState(null);

  const options = { refetchOnMountOrArgChange: true, pollingInterval: 60000 };
  const own = useSelfHistoryQuery({ userId: user.id, month: selectedMonth }, { ...options, skip: Boolean(subject) });
  const selected = useEmployeeHistoryQuery({ employeeId: subject?.id, month: selectedMonth }, { ...options, skip: !subject });
  const { currentData, error, refetch } = subject ? selected : own;
  if (error || !currentData) {
    return <section role="status" className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center text-sm text-[var(--color-text-muted)]">{error ? <>{!subject && error.status === 404 ? "No employee record is linked to this login." : "Unable to load attendance."} <button className="underline" onClick={refetch}>Retry</button></> : "Loading attendance..."}</section>;
  }
  const account = subject || currentData.summary?.employee;
  const employee = account && {
    name: account.fullName,
    employeeId: account.employeeCode,
    department: account.department?.name,
  };
  if (!employee) return <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center text-sm text-[var(--color-text-muted)]">No employee account is connected yet.</section>;

  const [year, month] = selectedMonth.split("-").map(Number);
  const lastDay = new Date(year, month, 0).getDate();
  const firstWeekday = new Date(year, month - 1, 1).getDay();
  const { records: monthAttendance, summary } = currentData;
  const attendanceByDay = new Map(monthAttendance.map((record) => [Number(record.date.slice(-2)), record]));
  const presentCount = summary?.presentDays ?? 0;
  const lateCount = summary?.lateDays ?? 0;
  const absentCount = summary?.counts.ABSENT ?? 0;
  const lastMonth = initialMonth > currentMonth ? initialMonth : currentMonth;
  const historyStart = shiftMonth(selectedMonth, -12);
  const monthOptions = [];
  for (let cursor = new Date(`${historyStart}-01T00:00:00`), end = new Date(`${lastMonth}-01T00:00:00`); cursor <= end; cursor.setMonth(cursor.getMonth() + 1)) monthOptions.push(`${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}`);
  const monthLabel = `${months[month - 1]} ${year}`;
  const selectedRecord = selectedDay ? attendanceByDay.get(selectedDay) : null;
  const gridLength = Math.ceil((firstWeekday + lastDay) / 7) * 7;
  const calendarDays = Array.from({ length: gridLength }, (_, index) => {
    const date = new Date(year, month - 1, index - firstWeekday + 1);
    const inMonth = date.getMonth() === month - 1;
    const day = date.getDate();
    return { index, date, day, inMonth, record: inMonth ? attendanceByDay.get(day) : null };
  });
  const moveMonth = (offset) => {
    const next = shiftMonth(selectedMonth, offset);
    if (monthOptions.includes(next)) setSelectedMonth(next);
    setSelectedDay(null);
  };
  const initials = employee.name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();

  const picker = <div className="flex w-full min-w-0 items-center gap-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-1 sm:w-auto sm:gap-2">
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
        <button type="button" disabled={selectedMonth >= lastMonth} onClick={() => moveMonth(1)} aria-label="Next month" className="shrink-0 rounded-lg p-1.5 text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)] disabled:opacity-35 sm:p-2">
          <ChevronRight size={17} />
        </button>
        <button type="button" aria-label="Go to current month" disabled={selectedMonth === currentMonth} onClick={() => { setSelectedMonth(currentMonth); setSelectedDay(null); }} className="shrink-0 whitespace-nowrap rounded-lg px-1.5 py-2 text-[9px] font-bold text-[var(--color-accent-dark)] hover:bg-[var(--color-surface)] disabled:opacity-40 sm:px-2 sm:text-xs">
          <span className="sm:hidden">Today</span>
          <span className="hidden sm:inline">This month</span>
        </button>
      </div>;
  const legend = <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold text-[var(--color-text-secondary)]">
            {["Present", "Late", "Absent", "Leave", "Half Day", "Short Day", "Holiday"].map((status) => (
              <span key={status} className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 ${statusSurfaces[status]}`}>
                <span className={`h-2 w-2 rounded-full ${statusDotStyles[status]}`} />
                {status}
              </span>
            ))}
          </div>;
  const calendar = <>
        {subject && <div className="mb-2">{legend}</div>}
        <div className="grid grid-cols-7 gap-1 rounded-xl bg-[var(--color-surface-secondary)]/70 p-1 sm:gap-1.5 sm:p-2">
          {weekdays.map((day) => (
            <div key={day} className="py-2 text-center text-[9px] font-bold uppercase tracking-[0.08em] text-[var(--color-text-muted)] sm:text-[10px]">{day}</div>
          ))}
          {calendarDays.map(({ index, day, inMonth, record }) => {
            const rowIndex = Math.floor(index / 7);
            const finalWeek = Math.ceil((firstWeekday + lastDay) / 7) - 1;
            const tooltipVertical = rowIndex < finalWeek ? "top-full mt-2" : "bottom-full mb-2";
            const weekday = index % 7;
            const tooltipHorizontal = weekday < 2 ? "left-0" : weekday > 4 ? "right-0" : "left-1/2 -translate-x-1/2";
            const selected = inMonth && selectedDay === day;
            const today = inMonth && selectedMonth === currentMonth && day === currentDate.getDate();
            const status = record?.status;
            return (
              <button
                type="button"
                key={`${index}-${day}`}
                disabled={!inMonth}
                aria-label={`${months[month - 1]} ${day}${record ? `, ${record.status}` : ", no attendance record"}`}
                onClick={() => { setSelectedDay(day); if (record) setDetailId(record.id); }}
                className="group relative flex aspect-square w-full items-center justify-center rounded-xl outline-none transition focus-visible:ring-2 focus-visible:ring-[var(--color-accent-dark)] disabled:cursor-default"
              >
                <span className={`relative flex h-full w-full items-center justify-center rounded-xl border text-[11px] font-semibold transition ${statusCellStyles[status] || "border-transparent bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)]"} ${!inMonth ? "text-[var(--color-text-muted)]/45" : ""} ${selected ? "ring-2 ring-offset-1 ring-[var(--color-accent-dark)]" : today ? "ring-2 ring-offset-1 ring-[var(--color-accent-dark)]/50" : ""}`}>
                  {day}{status === "Holiday" && <sup className="ml-0.5">H</sup>}
                </span>
                {record && (
                  <span className={`pointer-events-none absolute ${tooltipVertical} ${tooltipHorizontal} z-30 hidden w-52 rounded-xl border p-3 text-left shadow-xl sm:group-hover:block sm:group-focus-visible:block ${statusSurfaces[record.status] || "bg-[var(--color-surface)] text-[var(--color-text-primary)]"}`}>
                    <span className="flex items-center justify-between gap-2 border-b border-current/15 pb-2 text-xs font-bold">
                      <span>{dateLabel(`${selectedMonth}-${String(day).padStart(2, "0")}`, { day: "numeric", month: "short" })}</span>
                      <span>{record.status}</span>
                    </span>
                    {record?.leave && <span className="mt-1 block">{record.leave}</span>}
                    {record && <span className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[10px] leading-4"><span className="opacity-70">Check in</span><strong>{record.checkIn && record.checkIn !== "--" ? record.checkIn : "Not recorded"}</strong><span className="opacity-70">Check out</span><strong>{record.checkOut && record.checkOut !== "--" ? record.checkOut : "Not recorded"}</strong><span className="opacity-70">Hours</span><strong>{record.workingHours && record.workingHours !== "--" ? record.workingHours : "Not recorded"}</strong></span>}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {selectedDay && <div className={`mt-4 rounded-xl border p-3.5 ${selectedRecord ? statusSurfaces[selectedRecord.status] || "border-[var(--color-border)] bg-[var(--color-surface-secondary)] text-[var(--color-text-primary)]" : "border-[var(--color-border)] bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]"}`}>
          <p className="text-xs font-bold">{new Date(year, month - 1, selectedDay).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}{selectedRecord ? ` - ${selectedRecord.status}` : " - No attendance record"}</p>
          {selectedRecord?.leave && <p className="mt-1 text-xs">{selectedRecord.leave}</p>}
          {selectedRecord && <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[11px]"><span>Check in: <strong>{selectedRecord.checkIn && selectedRecord.checkIn !== "--" ? selectedRecord.checkIn : "Not recorded"}</strong></span><span>Check out: <strong>{selectedRecord.checkOut && selectedRecord.checkOut !== "--" ? selectedRecord.checkOut : "Not recorded"}</strong></span><span>Hours: <strong>{selectedRecord.workingHours && selectedRecord.workingHours !== "--" ? selectedRecord.workingHours : "Not recorded"}</strong></span></div>}
        </div>}
      {!monthAttendance.length && <p className="mt-3 text-center text-xs text-[var(--color-text-muted)]">No attendance records for {monthLabel}.</p>}
  </>;
  const history = monthAttendance.length ? <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto p-3">{monthAttendance.map((record) => <PersonalDay key={record.id}
      record={record} date={dateLabel(record.date)} tone={statusSurfaces[record.status]} onView={setDetailId} />)}</div> : <p className="p-4 text-xs text-[var(--color-text-muted)]">No attendance records for this month.</p>;
  const details = detailId && <RecordDetails collection={subject ? "attendance" : "attendance/me"} id={detailId} onClose={() => setDetailId(null)} />;

  if (subject) return <>
    {details}
    <MonthCard {...{ embedded, employee, initials, picker, summary, calendar, history, timezone }} />
  </>;

  return <div className="space-y-4">
      {details}
    <PageHeader icon={CalendarDays} section={user.role.name + " workspace"} title="Self History" description="Browse your monthly attendance records.">
      <div className="flex items-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-4 py-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-primary)] text-xs font-bold text-[var(--color-accent)]">{initials}</span><div><p className="text-xs font-bold text-[var(--color-text-primary)]">{employee.name}</p><p className="mt-1 text-[10px] text-[var(--color-text-muted)]">{employee.employeeId} · {employee.department}</p></div></div>
    </PageHeader>

    <section className="flex flex-col gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]">
          <CalendarDays size={18} />
        </span>
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-[var(--color-text-primary)]">Monthly history</h2>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">Browse your records month by month</p>
        </div>
      </div>
      {picker}
    </section>

    {summary && <section className="stats-grid grid grid-cols-2 gap-1.5 sm:grid-cols-5 sm:gap-2">
      {[
        { label: "Attendance", value: summary.totalDays, tone: "text-[var(--color-text-primary)]" },
        { label: "Present", value: presentCount, tone: "text-[var(--color-success)]" },
        { label: "Late (finalized)", value: lateCount, tone: "text-[var(--color-warning)]" },
        { label: "Absent", value: absentCount, tone: "text-[var(--color-danger)]" },
        { label: "Leave days", value: leaveDays(summary), tone: "text-[var(--color-info)]" },
        { label: "Holiday (H)", value: summary.counts.HOLIDAY ?? 0, tone: "text-indigo-700" },
        { label: "Short days", value: summary.counts.SHORT_DAY ?? 0, tone: "text-teal-700" },
        { label: "Half days", value: summary.counts.HALF_DAY, tone: "text-[var(--color-info)]" },
        { label: "Finalized", value: summary.finalizedDays, tone: "text-[var(--color-success)]" },
        { label: "Pending", value: summary.pendingDays, tone: "text-[var(--color-warning)]" },
        { label: "Worked (finalized)", value: duration(summary.workedMinutes), tone: "text-[var(--color-text-primary)]" },
        { label: "Late min (finalized)", value: summary.lateMinutes, tone: "text-[var(--color-warning)]" },
      ].map((item) => (
        <article key={item.label} className="min-w-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-1 py-1.5 text-center shadow-sm sm:rounded-2xl sm:px-3 sm:py-2.5 sm:text-left">
          <p className="text-[11px] font-semibold text-[var(--color-text-muted)] sm:truncate sm:text-[9px] sm:font-bold sm:uppercase sm:tracking-wide">
            {item.label.replace(" (finalized)", "")}
            {item.label.endsWith(" (finalized)") && <span className="hidden sm:inline"> (finalized)</span>}
          </p>
          <p className={`text-sm font-bold sm:mt-1 sm:text-lg ${item.tone}`}>{item.value}</p>
          <p className="mt-0.5 hidden truncate text-[9px] text-[var(--color-text-muted)] sm:block">{monthLabel}</p>
        </article>
      ))}
      <p className="col-span-full text-center text-[10px] text-[var(--color-text-muted)] sm:hidden">Late days, late minutes and worked time include finalized days only.</p>
    </section>}

    <div className="grid items-start gap-4 xl:grid-cols-10">
      <section className="min-w-0 overflow-visible rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm p-4 sm:p-5 xl:col-span-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]"><CalendarDays size={18} /></span>
            <div>
              <h2 className="text-lg font-bold text-[var(--color-text-primary)]">Attendance calendar</h2>
              <p className="mt-1 text-[10px] text-[var(--color-text-muted)] sm:text-xs">{presentCount} present · {lateCount} late · {absentCount} absent</p>
            </div>
          </div>
          {legend}
        </div>
        {calendar}
    </section>

    <div className="min-w-0 xl:col-span-6 xl:self-stretch xl:[contain:size]"><section className="flex min-h-0 flex-col overflow-hidden xl:h-full rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm"><div className="flex items-center gap-3 border-b border-[var(--color-border)] p-4"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]"><Clock3 size={16} /></span><div><h2 className="text-lg font-bold text-[var(--color-text-primary)]">Attendance history</h2><p className="mt-1 text-[10px] text-[var(--color-text-muted)]">{monthLabel}</p></div></div>{history}</section>
    </div></div>
  </div>;
}
