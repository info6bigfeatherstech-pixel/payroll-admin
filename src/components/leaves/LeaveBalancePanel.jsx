import { CalendarDays, ShieldCheck } from "lucide-react";
import { initialSettings } from "../../data/settingsData";

const MONTHLY_LEAVE_ALLOWANCE = initialSettings.leave.monthlyLeaveAllowance;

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

function LeaveBalancePanel({ employees = [], leaves = [], employee }) {
  const isEmployeeView = Boolean(employee);
  const visibleEmployees = isEmployeeView ? [employee] : employees;
  const now = new Date();
  const monthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
  const monthEnd = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()).padStart(2, "0")}`;
  const monthLabel = now.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  const balances = visibleEmployees.map((item) => {
    const used = approvedLeaveDaysInMonth(leaves, item.employeeId, monthStart, monthEnd);
    return {
      employee: item,
      used,
      remaining: roundDays(MONTHLY_LEAVE_ALLOWANCE - used),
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
              {MONTHLY_LEAVE_ALLOWANCE} total days per month. Approved leave of any type used in {monthLabel} is deducted.
            </p>
          </div>
        </div>
        <span className="flex items-center gap-1.5 rounded-full bg-[var(--color-surface-secondary)] px-3 py-1.5 text-[10px] font-semibold text-[var(--color-text-secondary)]">
          <CalendarDays size={13} />
          {monthLabel}
        </span>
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
                  {formatDays(balances[0].used)} approved of {MONTHLY_LEAVE_ALLOWANCE} days
                </p>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--color-border)]">
                <div
                  className="h-full rounded-full bg-[var(--color-accent-dark)]"
                  style={{ width: `${Math.min((balances[0].used / MONTHLY_LEAVE_ALLOWANCE) * 100, 100)}%` }}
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
          <table className="w-full min-w-[760px] text-left">
            <thead className="bg-[var(--color-surface-secondary)]">
              <tr>
                <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wide text-[var(--color-text-muted)] sm:px-5">Employee</th>
                <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wide text-[var(--color-text-muted)] sm:px-5">Monthly allowance</th>
                <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wide text-[var(--color-text-muted)] sm:px-5">Approved used</th>
                <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wide text-[var(--color-text-muted)] sm:px-5">Remaining balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {balances.map(({ employee: item, used, remaining }) => (
                <tr key={item.employeeId} className="hover:bg-[var(--color-surface-hover)]">
                  <td className="px-4 py-3 sm:px-5">
                    <p className="text-xs font-bold text-[var(--color-text-primary)]">{item.name}</p>
                    <p className="mt-1 text-[10px] text-[var(--color-text-muted)]">{item.employeeId} · {item.department || "No department"}</p>
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold text-[var(--color-text-secondary)] sm:px-5">{MONTHLY_LEAVE_ALLOWANCE} days</td>
                  <td className="px-4 py-3 text-xs font-semibold text-[var(--color-text-secondary)] sm:px-5">{formatDays(used)} days</td>
                  <td className={`px-4 py-3 text-xs font-bold sm:px-5 ${remaining < 0 ? "text-[var(--color-danger)]" : "text-[var(--color-text-primary)]"}`}>{formatBalance(remaining)}</td>
                </tr>
              ))}
              {balances.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-5 py-8 text-center text-xs text-[var(--color-text-muted)]">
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
