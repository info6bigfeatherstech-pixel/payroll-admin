import { dayCharge, leavePartLabel } from "../../services/leaveDuration";
import { calendarLabelDate } from "../../utils/companyTime";
import { CalendarDays, ChevronRight, Inbox } from "lucide-react";

const badges = {
  PENDING: "bg-amber-50 text-amber-800",
  APPROVED: "bg-emerald-50 text-emerald-800",
  REJECTED: "bg-rose-50 text-rose-800",
  CANCELLED: "bg-slate-100 text-slate-700",
};

const date = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", year: "numeric",
});

function RequestRow({ row, onOpen }) {
  const { employee, from, to, days, status } = row;
  const initials = employee.fullName.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase();
  const part = leavePartLabel(row);
  const pending = status === "PENDING";
  return <tr className="grid grid-cols-[1fr_auto] items-center gap-3 rounded-2xl border border-[var(--color-border)] bg-white p-4">
    <td className="col-span-2">
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-xl bg-[var(--color-accent-light)] text-xs font-bold text-[var(--color-accent-dark)]">{initials}</span>
        <div>
          <p className="font-semibold">{employee.fullName}</p>
          <p className="mt-0.5 text-xs text-[var(--color-text-secondary)]">{employee.employeeCode} &middot; {employee.department?.name || "Unassigned"}</p>
        </div>
      </div>
    </td>
    <td className="font-medium">{row.leaveType.name}</td>
    <td className="col-span-2 row-start-3 text-[var(--color-text-secondary)]">
      <div className="flex items-center gap-2">
        <CalendarDays size={15} className="shrink-0 text-[var(--color-accent-dark)]" />
        {date.formatRange(calendarLabelDate(from), calendarLabelDate(to))}
      </div>
      {part && <p className="ml-6 mt-1 text-xs font-medium">{part}</p>}
    </td>
    <td className="col-start-2 row-start-2 text-right font-semibold tabular-nums">
      {dayCharge(days)}
    </td>
    <td>
      <span className={"inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold capitalize " + badges[status]}>
        <span className="size-1.5 rounded-full bg-current" />{status.toLowerCase()}
      </span>
    </td>
    {onOpen && <td className="text-right">
      <button onClick={() => onOpen(row.id)} className={"inline-flex min-h-10 items-center justify-center gap-1 rounded-xl px-3 text-xs font-semibold " +
        (pending ? "bg-[var(--color-primary)] text-[var(--color-accent)] hover:bg-[var(--color-primary-hover)]" : "border border-[var(--color-border-hover)] hover:bg-[var(--color-surface-secondary)]")}>
        {pending ? "Review" : "View"}<span className="sr-only"> request for {employee.fullName}</span><ChevronRight size={15} />
      </button>
    </td>}
  </tr>;
}

export default function LeaveTable({ rows, onOpen }) {
  if (!rows.length) return <div className="grid justify-items-center gap-3 rounded-2xl border border-dashed border-[var(--color-border-hover)] p-10 text-center text-sm">
    <Inbox className="text-[var(--color-accent-dark)]" />No leave requests match these filters.
  </div>;
  return <div className="leave-request-list">
    <div>
      <table className="block w-full text-left text-sm [overflow-wrap:anywhere]">
        <thead className="hidden">
          <tr>{["Employee", "Leave type", "Leave dates", "Duration", "Status", ...(onOpen ? ["Details"] : [])].map(h =>
            <th scope="col" className="p-3 first:pl-4" key={h}>{h}</th>)}</tr>
        </thead>
        <tbody className="grid gap-3">
          {rows.map(row => <RequestRow key={row.id} row={row} onOpen={onOpen} />)}
        </tbody>
      </table>
    </div>
  </div>;
}
