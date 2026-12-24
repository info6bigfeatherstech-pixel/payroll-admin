import { useState } from "react";
import { CalendarDays, ShieldCheck } from "lucide-react";
import { initialSettings } from "../../data/settingsData";

function roundDays(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function formatDays(value) {
  return Number(value).toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

function formatBalance(value) {
  return value >= 0
    ? `${formatDays(value)} days left`
    : `${formatDays(Math.abs(value))} days over`;
}

function approvedLeaveDaysInMonth(leaves, employeeId, monthStart, monthEnd) {
  return leaves.reduce((total, leave) => {
    if (
      leave.employeeId !== employeeId ||
      leave.status !== "Approved" ||
      leave.fromDate > monthEnd ||
      leave.toDate < monthStart
    ) {
      return total;
    }

    const overlapStart = leave.fromDate > monthStart ? leave.fromDate : monthStart;
    const overlapEnd = leave.toDate < monthEnd ? leave.toDate : monthEnd;
    const startTime = Date.parse(`${overlapStart}T00:00:00Z`);
    const endTime = Date.parse(`${overlapEnd}T00:00:00Z`);
    return total + Math.floor((endTime - startTime) / 86400000) + 1;
  }, 0);
}

function LeaveBalancePanel({
  employees = [],
  leaves = [],
  employee,
  leavePolicy = initialSettings.leave,
  adjustments = [],
  canAdjust = false,
  onAdjust,
}) {
  const isEmployeeView = Boolean(employee);
  const visibleEmployees = isEmployeeView ? [employee] : employees;
  const now = new Date();
  const defaultPeriod = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const [selectedPeriod, setSelectedPeriod] = useState(defaultPeriod);
  const [year, month] = selectedPeriod.split("-").map(Number);
  const periodDate = new Date(year, month - 1, 1);
  const monthStart = `${selectedPeriod}-01`;
  const monthEnd = `${selectedPeriod}-${String(new Date(year, month, 0).getDate()).padStart(2, "0")}`;
  const monthLabel = periodDate.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  const monthlyAllowance = Number(leavePolicy.monthlyLeaveAllowance ?? initialSettings.leave.monthlyLeaveAllowance);
  const balances = visibleEmployees.map((item) => {
    const used = approvedLeaveDaysInMonth(leaves, item.employeeId, monthStart, monthEnd);
    const adjustmentEntries = adjustments.filter((entry) => entry.employeeId === item.employeeId && entry.period === selectedPeriod);
    const adjustment = adjustmentEntries
      .reduce((total, entry) => total + Number(entry.days || 0), 0);
    return {
      employee: item,
      used,
      adjustmentEntries,
      adjustment: roundDays(adjustment),
      remaining: roundDays(monthlyAllowance + adjustment - used),
    };
  });

  return (
    <section className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] p-4 sm:px-5">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-success-bg)] text-[var(--color-success)]">
            <ShieldCheck size={18} />
          </span>
          <div>
            <h2 className="text-sm font-bold text-[var(--color-text-primary)]">
              {isEmployeeView ? "My leave balance" : "Employee leave balances"}
            </h2>
            <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
              {monthlyAllowance} total days per month. Approved leave of any type used in {monthLabel} is deducted.
            </p>
          </div>
        </div>
        {!isEmployeeView && canAdjust ? (
          <label className="flex items-center gap-2 rounded-full bg-[var(--color-surface-secondary)] px-3 py-1.5 text-[10px] font-semibold text-[var(--color-text-secondary)]">
            <CalendarDays size={13} />
            <span className="sr-only">Balance month</span>
            <input
              type="month"
              aria-label="Balance month"
              value={selectedPeriod}
              onChange={(event) => {
                if (event.target.value) setSelectedPeriod(event.target.value);
              }}
              className="bg-transparent outline-none"
            />
          </label>
        ) : (
          <span className="flex items-center gap-1.5 rounded-full bg-[var(--color-surface-secondary)] px-3 py-1.5 text-[10px] font-semibold text-[var(--color-text-secondary)]">
            <CalendarDays size={13} />
            {monthLabel}
          </span>
        )}
      </div>

      {isEmployeeView ? (
        <div className="p-4 sm:p-5">
          {balances[0] && (
            <article className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[var(--color-text-secondary)]">Shared monthly leave balance</p>
                  <p className={`mt-2 text-2xl font-bold ${balances[0].remaining < 0 ? "text-[var(--color-danger)]" : "text-[var(--color-text-primary)]"}`}>
                    {formatBalance(balances[0].remaining)}
                  </p>
                </div>
                <p className="text-xs text-[var(--color-text-muted)]">
                  {formatDays(balances[0].used)} approved of {monthlyAllowance} days
                  {balances[0].adjustment ? ` · ${balances[0].adjustment > 0 ? "+" : ""}${formatDays(balances[0].adjustment)} adjusted` : ""}
                </p>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--color-border)]">
                <div
                  className="h-full rounded-full bg-[var(--color-accent-dark)]"
                  style={{ width: `${Math.min((balances[0].used / Math.max(monthlyAllowance + balances[0].adjustment, 1)) * 100, 100)}%` }}
                />
              </div>
              <p className="mt-2 text-[10px] text-[var(--color-text-muted)]">
                Choose Casual, Sick, Earned, or Unpaid Leave when applying. All types use the same monthly balance.
              </p>
            </article>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead className="bg-[var(--color-surface-secondary)]">
              <tr>
                <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wide text-[var(--color-text-muted)] sm:px-5">Employee</th>
                <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wide text-[var(--color-text-muted)] sm:px-5">Monthly allowance</th>
                <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wide text-[var(--color-text-muted)] sm:px-5">Approved used</th>
                <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wide text-[var(--color-text-muted)] sm:px-5">Adjustments</th>
                <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wide text-[var(--color-text-muted)] sm:px-5">Remaining balance</th>
                {canAdjust && <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wide text-[var(--color-text-muted)] sm:px-5">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {balances.map(({ employee: item, used, adjustment, adjustmentEntries, remaining }) => (
                <tr key={item.employeeId} className="hover:bg-[var(--color-surface-hover)]">
                  <td className="px-4 py-3 sm:px-5">
                    <p className="text-xs font-bold text-[var(--color-text-primary)]">{item.name}</p>
                    <p className="mt-1 text-[10px] text-[var(--color-text-muted)]">{item.employeeId} · {item.department || "No department"}</p>
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold text-[var(--color-text-secondary)] sm:px-5">{formatDays(monthlyAllowance)} days</td>
                  <td className="px-4 py-3 text-xs font-semibold text-[var(--color-text-secondary)] sm:px-5">{formatDays(used)} days</td>
                  <td className={`px-4 py-3 text-xs font-semibold sm:px-5 ${adjustment ? adjustment > 0 ? "text-[var(--color-success)]" : "text-[var(--color-danger)]" : "text-[var(--color-text-muted)]"}`}>
                    {adjustment ? (
                      <span title={adjustmentEntries.map((entry) => `${entry.days > 0 ? "+" : ""}${entry.days} days: ${entry.reason}`).join("; ")}>
                        {adjustment > 0 ? "+" : ""}{formatDays(adjustment)} days
                        <span className="mt-1 block max-w-[180px] truncate text-[9px] font-normal text-[var(--color-text-muted)]">
                          {adjustmentEntries.length} adjustment{adjustmentEntries.length === 1 ? "" : "s"} · {adjustmentEntries[0].reason}
                        </span>
                      </span>
                    ) : "—"}
                  </td>
                  <td className={`px-4 py-3 text-xs font-bold sm:px-5 ${remaining < 0 ? "text-[var(--color-danger)]" : "text-[var(--color-text-primary)]"}`}>{formatBalance(remaining)}</td>
                  {canAdjust && <td className="px-4 py-3 sm:px-5"><button type="button" onClick={() => onAdjust?.(item, selectedPeriod)} aria-label={`Adjust leave balance for ${item.name}`} className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[10px] font-bold text-[var(--color-accent-dark)] transition hover:bg-[var(--color-accent-light)]">Adjust</button></td>}
                </tr>
              ))}
              {balances.length === 0 && (
                <tr>
                  <td colSpan={canAdjust ? 6 : 5} className="px-5 py-8 text-center text-xs text-[var(--color-text-muted)]">
                    No employee leave balances to show.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default LeaveBalancePanel;
