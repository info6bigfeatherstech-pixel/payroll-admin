import { useWorkspace } from "../../context/WorkspaceContext";
import { useState } from "react";
import { useMonthlySummaryQuery } from "../../services/attendanceApi";
import { officeDate } from "../../services/attendanceData";
import { duration, leaveDays } from "../../services/attendanceRecords";

const headers = ["Employee", "Finalized", "Pending", "Present", "Half days", "Short days", "Leave days", "Absent", "Missing punch",
  "Holiday (H)", "Weekly off", "Off days worked", "Late days", "Worked", "Late", "Early leave"];

export default function MonthlySummary() {
  const { timezone } = useWorkspace();
  const today = officeDate(timezone).slice(0, 7);
  const [month, setMonth] = useState(today);
  const valid = /^\d{4}-(0[1-9]|1[0-2])$/.test(month) && month <= today;
  const { currentData, error, refetch } = useMonthlySummaryQuery(month, {
    skip: !valid, refetchOnMountOrArgChange: true, pollingInterval: month === today ? 60000 : 0,
  });

  return <section className="space-y-4 text-sm">
    <label className="flex items-center gap-3 font-semibold">Attendance month
      <input type="month" max={today} value={month} onChange={event => setMonth(event.target.value)}
        className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3" />
    </label>
    <p>Time totals cover finalized days only. Present includes half-day and short-day credits. Leave days count full days marked as leave.</p>
    {!valid ? <p role="alert">Select the current month or an earlier month.</p> :
      error ? <p role="alert">{error.message} <button className="underline" onClick={refetch}>Retry</button></p> :
      !currentData ? <p role="status">Loading monthly summary...</p> :
      !currentData.length ? <p role="status">No employees found for this month.</p> :
      <div className="overflow-x-auto rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]">
        <table className="w-full whitespace-nowrap text-right" aria-label={"Attendance for " + month}>
          <thead className="bg-[var(--color-surface-secondary)]"><tr>
            {headers.map(label => <th key={label} scope="col" className="p-3 first:text-left">{label}</th>)}
          </tr></thead>
          <tbody>{currentData.map(row => <tr key={row.employee.id} className="border-t border-[var(--color-border)]">
            <th scope="row" className="sticky left-0 bg-[var(--color-surface)] p-3 text-left">
              {row.employee.fullName}<div className="text-xs font-normal">{row.employee.employeeCode}</div>
            </th>
            {[row.finalizedDays, row.pendingDays, row.presentDays, row.counts.HALF_DAY, row.counts.SHORT_DAY ?? 0, leaveDays(row), row.counts.ABSENT,
              row.counts.MISSING_PUNCH, row.counts.HOLIDAY ?? 0, row.counts.WEEKLY_OFF, row.weeklyOffWorkedDays, row.lateDays,
              duration(row.workedMinutes), duration(row.lateMinutes), duration(row.earlyLeaveMinutes)]
              .map((value, index) => <td key={headers[index + 1]} className="p-3">{value}</td>)}
          </tr>)}</tbody>
        </table>
      </div>}
  </section>;
}
