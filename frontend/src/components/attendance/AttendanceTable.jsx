import { useWorkspace } from "../../context/WorkspaceContext";
import { PhaseBadge } from "./AttendanceState";
import { useState } from "react";
import { ChevronLeft, ChevronRight, Eye, Search } from "lucide-react";
import { checkout, shiftEnd, duration, label, punchTime, statuses, leaveLabel } from "../../services/attendanceRecords";

const colors = {
  PRESENT: "bg-[var(--color-success-bg)] text-[var(--color-success)]",
  ABSENT: "bg-[var(--color-danger-bg)] text-[var(--color-danger)]",
  MISSING_PUNCH: "bg-[var(--color-danger-bg)] text-[var(--color-danger)]",
  LEAVE: "bg-violet-100 text-violet-800",
  HOLIDAY: "bg-indigo-50 text-indigo-800",
  SHORT_DAY: "bg-teal-50 text-teal-800",
  HALF_DAY: "bg-[var(--color-warning-bg)] text-[var(--color-warning)]",
};
const control = "min-w-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-sm outline-none focus:border-[var(--color-accent-dark)]";
const cell = "whitespace-nowrap px-5 py-4";
const icon = "rounded-lg p-2 hover:bg-[var(--color-surface-hover)] disabled:opacity-40";

export default function AttendanceTable({ records, punches, correctionDisabled, onCorrect, onHistory, onView, query, setQuery, filter, setFilter, punchStatus, setPunchStatus }) {
  const { timezone } = useWorkspace();
  const [page, setPage] = useState(1);
  const pages = Math.max(1, Math.ceil(records.length / 10));
  const current = Math.min(page, pages);
  const headers = ["Employee", "Shift", ...(punches ?
    ["Office date", "Time (" + timezone + ")", "Method", "Source"] :
    ["Check in", "Last punch", "Check out", "Worked", "Punches", "Status"]), "Details"];
  const options = punches ? ["TERMINAL", "MANUAL", "SIMULATOR"] : [...statuses, "WITH_LEAVE", "LATE"];
  return <section className="overflow-hidden rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
    <div className="flex flex-col justify-between gap-3 p-3 sm:p-5 xl:flex-row xl:items-center">
      <h2 className="text-lg font-bold">{punches ? "Punch Logs" : "Employee Attendance Records"}<span className="ml-2 inline-block rounded-full bg-[var(--color-accent-light)] px-2.5 py-1 text-xs">{records.length}</span></h2>
      <div className="rounded-2xl bg-[var(--color-surface-secondary)] p-2 flex min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap">
        <label className="relative">
          <Search size={16} className="absolute left-3 top-3.5 text-[var(--color-text-muted)]" />
          <input className={control + " w-full pl-9"} type="search" aria-label="Search records" placeholder="Search employee or shift" value={query}
            onChange={event => { setQuery(event.target.value); setPage(1); }} />
        </label>
        <select className={control} aria-label={punches ? "Filter by source" : "Filter by status"} value={filter}
          onChange={event => { setFilter(event.target.value); setPage(1); }}>
          <option value="">{punches ? "All sources" : "All statuses"}</option>
          {options.map(value => <option key={value} value={value}>{label(value)}</option>)}
        </select>
        {punches && <select className={control} aria-label="Filter by punch status" value={punchStatus}
          onChange={event => { setPunchStatus(event.target.value); setPage(1); }}>
          <option value="">All punches</option>
          <option value="active">Active</option>
          <option value="ignored">Ignored</option>
        </select>}
      </div>
    </div>
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-y border-[var(--color-border)] bg-[var(--color-surface-secondary)] text-xs uppercase tracking-wide text-[var(--color-text-muted)]">
          <tr>{headers.map(title => <th key={title} className={cell}>{title}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-[var(--color-border)]">
          {records.slice((current - 1) * 10, current * 10).map(row =>
            <tr key={row.id} onClick={() => onView(row.id)} className="cursor-pointer hover:bg-[var(--color-surface-hover)]">
              <td className={cell}>
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--color-accent-light)] text-xs font-bold text-[var(--color-accent-dark)]">
                    {row.employee?.fullName.split(" ").map(word => word[0]).join("").slice(0, 2).toUpperCase()}
                  </span>
                  <div><strong>{row.employee?.fullName}</strong><p className="mt-1 text-xs text-[var(--color-text-muted)]">
                    {[row.employee?.employeeCode, row.employee?.department?.name].filter(Boolean).join(" / ")}</p></div>
                </div>
              </td>
              <td className={cell}>{row.shift?.name || "--"}
                {punches && <p className="text-xs text-[var(--color-text-muted)]">Shift date: {row.shiftDate}</p>}
                {!punches && <p className="text-xs text-[var(--color-text-muted)]">Ends {shiftEnd(row, timezone)} {timezone}</p>}
              </td>
              {punches ? <>
                <td className={cell}>{row.officeDate}</td><td className={cell}>{punchTime(row, timezone)}</td>
                <td className={cell}>{label(row.method)}</td><td className={cell}>{label(row.source)}<p className="text-xs font-semibold">{row.isIgnored ? "Ignored" : "Active"}</p></td>
              </> : <>
                <td className={cell}>{row.checkInTime || "--"}{row.lateMinutes > 0 && <p className="text-xs text-[var(--color-warning)]">{row.lateMinutes} min late</p>}</td>
                <td className={cell}>{row.lastPunchTime || "--"}</td>
                <td className={cell}>{checkout(row) || "--"}</td><td className={cell}>{duration(row.workedMinutes)}</td>
                <td className={cell}>{row.punchCount}</td>
                <td className={cell}><span className={"rounded-full px-3 py-1 text-xs font-semibold " + (colors[row.status] || "bg-[var(--color-info-bg)] text-[var(--color-info)]")}>{row.status === "HOLIDAY" ? "H - Holiday" : label(row.status)}</span>
                  {leaveLabel(row) && <p className="mt-1 text-xs font-medium">{leaveLabel(row)}</p>}
                  <div className="mt-1"><PhaseBadge row={row} /></div></td>
              </>}
              <td className={cell}><button className={icon} aria-label={"View details for " + row.employee?.fullName} title="View details"><Eye size={17} /></button>
                {!punches && onCorrect && <button disabled={correctionDisabled} className="disabled:opacity-50 ml-2 text-xs font-semibold underline" onClick={event => {
                  event.stopPropagation();
                  onCorrect("add", row);
                }}>Add Correction</button>}
                {!punches && onHistory && <button className="ml-2 text-xs font-semibold underline"
                  onClick={event => { event.stopPropagation(); onHistory(row.employee); }}>Correction History</button>}
              </td>
            </tr>)}
        </tbody>
      </table>
    </div>
    {!records.length && <p className="p-8 text-center text-sm text-[var(--color-text-muted)]">No matching records for this date.</p>}
    <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] px-5 py-3 text-xs">
      <span>{records.length} records</span>
      <div className="flex items-center gap-3">
        <button className={icon} aria-label="Previous page" disabled={current === 1} onClick={() => setPage(current - 1)}><ChevronLeft size={16} /></button>
        Page {current} of {pages}
        <button className={icon} aria-label="Next page" disabled={current === pages} onClick={() => setPage(current + 1)}><ChevronRight size={16} /></button>
      </div>
    </footer>
  </section>;
}
