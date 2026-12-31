import { leavePartLabel } from "../../services/leaveDuration";
import { calendarLabelDate, companyStamp } from "../../utils/companyTime";
import { useWorkspace } from "../../context/WorkspaceContext";
import { ArrowRight, Ban, CalendarDays, Check, History, CircleCheck, CircleX, Clock3, MessageSquareText, Send } from "lucide-react";

const states = {
  PENDING: ["Pending", Clock3, "bg-amber-50 text-amber-800 ring-amber-200"],
  APPROVED: ["Approved", CircleCheck, "bg-emerald-50 text-emerald-800 ring-emerald-200"],
  REJECTED: ["Rejected", CircleX, "bg-rose-50 text-rose-800 ring-rose-200"],
  CANCELLED: ["Cancelled", Ban, "bg-slate-100 text-slate-700 ring-slate-200"],
};

const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });
const fullDate = value => date.format(calendarLabelDate(value));

const weekday = new Intl.DateTimeFormat("en-GB", { weekday: "long" });

function LeaveDate({ value, label }) {
  return <div className="min-w-0">
    <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-accent-dark)]">{label}</p>
    <time dateTime={value} className="mt-1 block text-base font-bold tracking-tight">{fullDate(value)}</time>
    <p className="mt-0.5 text-xs text-[var(--color-text-secondary)]">{weekday.format(calendarLabelDate(value))}</p>
  </div>;
}

function Activity({ icon: Icon, title, person, at, note, color }) {
  const { timezone } = useWorkspace();
  return <li className="group relative flex items-start gap-3 pb-5 last:pb-0">
    <span aria-hidden="true" className="absolute inset-y-0 left-4 border-l border-[var(--color-border-hover)] group-last:hidden" />
    <span className={"relative grid size-8 shrink-0 place-items-center rounded-full ring-4 ring-white " + color}>
      <Icon size={15} aria-hidden="true" />
    </span>
    <div className="min-w-0 flex-1">
      <div className="flex flex-wrap justify-between gap-x-3 gap-y-1">
        <div>
          <p className="text-sm font-bold">{title}</p>
          {person && <p className="mt-0.5 text-xs text-[var(--color-text-secondary)]">{person.fullName}</p>}
        </div>
        <time className="text-xs tabular-nums text-[var(--color-text-secondary)] sm:text-right" dateTime={at}>
          {timezone ? companyStamp(at, timezone, { dateStyle: "medium" }) : "Timezone unavailable"} <span className="mt-0.5 sm:block">{timezone && companyStamp(at, timezone, { hour: "numeric", minute: "2-digit", hour12: true })} {timezone}</span>
        </time>
      </div>
      {note && <p className="mt-2 whitespace-pre-wrap rounded-xl bg-[var(--color-surface-secondary)] p-3 text-sm">{note}</p>}
    </div>
  </li>;
}

export default function RequestSummary({ row }) {
  const [status, StatusIcon, tone] = states[row.status] || [row.status, Clock3, "bg-slate-100"];
  const { employee, leaveType } = row;
  const initials = employee.fullName.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase();
  const part = leavePartLabel(row);
  const range = row.from !== row.to;
  return <>
    <section className="overflow-hidden rounded-3xl border border-[var(--color-border)] bg-white shadow-sm [overflow-wrap:anywhere]">
      <header className="flex flex-wrap items-center gap-3 border-b border-[var(--color-border)] p-4 sm:px-5">
        <span aria-hidden="true" className="grid size-11 shrink-0 ring-2 ring-[var(--color-accent-light)] ring-offset-2 place-items-center rounded-2xl bg-[var(--color-primary)] font-bold text-[var(--color-accent)]">{initials}</span>
        <div className="min-w-0 flex-1 basis-28">
          <h3 className="text-base font-bold">{employee.fullName}</h3>
          <p className="mt-0.5 text-xs text-[var(--color-text-secondary)]">ID {employee.employeeCode}{employee.department?.name && <> &middot; {employee.department.name}</>}</p>
        </div>
        <span className={"inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset " + tone}>
          <StatusIcon size={14} aria-hidden="true" />{status}
        </span>
      </header>
      <div className="bg-[var(--color-accent-light)] p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <CalendarDays size={19} className="text-[var(--color-accent-dark)]" />
          <h4 className="text-lg font-bold tracking-tight">{leaveType.name}</h4>
          {typeof leaveType.isPaid === "boolean" && <span className="rounded-full border border-[var(--color-accent)] bg-white/80 px-2.5 py-1 text-xs font-semibold text-[var(--color-accent-dark)]">{leaveType.isPaid ? "Paid" : "Unpaid"}</span>}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <div className="flex min-w-0 flex-1 items-center justify-between gap-2" style={{ flexBasis: range ? "15rem" : "7rem" }}>
            <LeaveDate value={row.from} label={range ? "From" : "Leave date"} />
            {range && <>
              <ArrowRight className="shrink-0 text-[var(--color-accent-dark)]" size={17} aria-hidden="true" />
              <LeaveDate value={row.to} label="To" />
            </>}
          </div>
          <div className="flex max-w-[8rem] flex-wrap items-baseline justify-center gap-x-1.5 rounded-2xl bg-[var(--color-primary)] px-4 py-3 text-center text-white shadow-sm sm:ml-4">
            <span className="w-full text-xs text-slate-200">Leave charge</span>
            <strong className="text-2xl leading-tight text-[var(--color-accent)]">{row.days}</strong>
            <span className="text-sm font-medium">{Number(row.days) === 1 ? "day" : "days"}</span>
            {part && <span className="mt-1 w-full text-xs text-slate-200">{part}</span>}
          </div>
        </div>
      </div>
      <div className="flex items-start gap-3 p-4 sm:px-5">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[var(--color-surface-secondary)] text-[var(--color-accent-dark)]"><MessageSquareText size={17} /></span>
        <div>
          <h4 className="text-xs font-semibold text-[var(--color-text-secondary)]">Reason for leave</h4>
          <p className="mt-1 whitespace-pre-wrap text-sm font-medium leading-5">{row.reason}</p>
        </div>
      </div>
    </section>
    <section className="rounded-3xl border border-[var(--color-border)] bg-white p-4 shadow-sm [overflow-wrap:anywhere] sm:px-5">
      <h3 className="mb-4 flex items-center gap-2 border-b border-[var(--color-border)] pb-3 text-sm font-bold">
        <History size={17} className="text-[var(--color-accent-dark)]" />Request history
      </h3>
      <ol>
        <Activity icon={Send} color="bg-amber-100 text-amber-900" title="Submitted" person={row.createdBy} at={row.createdAt} />
        {row.decidedAt && <Activity icon={row.status === "REJECTED" ? CircleX : Check}
          color={row.status === "REJECTED" ? "bg-rose-100 text-rose-800" : "bg-emerald-100 text-emerald-800"}
          title={row.status === "REJECTED" ? "Rejected" : "Approved"} person={row.decidedBy} at={row.decidedAt} note={row.decisionNote} />}
        {row.cancelledAt && <Activity icon={Ban} color="bg-slate-200 text-slate-700" title="Cancelled" person={row.cancelledBy} at={row.cancelledAt} />}
      </ol>
    </section>
  </>;
}
