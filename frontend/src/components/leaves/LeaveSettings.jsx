import CompanyTimeBoundary from "../CompanyTimeBoundary";
import { useWorkspace } from "../../context/WorkspaceContext";
import BalanceCard from "./BalanceCard";
import { useState } from "react";
import { CalendarDays, CalendarPlus, Clock3, Layers, PencilLine, Power, UserRound, WalletCards } from "lucide-react";
import { action, field } from "../DirectoryDialog";
import { useLeaveBalancesQuery, useLeaveTypeOptionsQuery } from "../../services/leaveApi";
import { useReportingManagersQuery } from "../../services/workforce";
import { officeDate } from "../../services/attendanceData";
import LeavePolicyModal from "./LeavePolicyModal";
import LeaveBalanceAdjustmentModal from "./LeaveBalanceAdjustmentModal";

const panel = "space-y-5 rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5";
const cardGrid = "grid grid-cols-[repeat(auto-fit,minmax(min(100%,19rem),1fr))] gap-4";
const card = "flex min-w-0 flex-col rounded-2xl border border-[var(--color-border)] bg-white p-5 shadow-sm [overflow-wrap:anywhere]";
const codeBadge = "grid min-h-10 min-w-10 max-w-24 place-items-center rounded-xl bg-[var(--color-accent-light)] px-2 text-sm font-bold text-[var(--color-accent-dark)]";

function LoadState({ query }) {
  if (query.error) return <p role="alert">{query.error.message} <button className="underline" onClick={query.refetch}>Retry</button></p>;
  return query.isFetching && <p role="status">Loading...</p>;
}

export function LeaveTypes() {
  const types = useLeaveTypeOptionsQuery();
  const [dialog, setDialog] = useState(null);
  const [notice, setNotice] = useState("");
  return <section className={panel}>
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[var(--color-primary)] text-[var(--color-accent)]"><Layers size={22} /></span>
        <div>
          <h2 className="text-xl font-bold">Leave types</h2>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">Manage paid and unpaid leave, duration rules and availability.</p>
        </div>
      </div>
      <button className={action + " inline-flex min-h-11 items-center justify-center gap-2 max-sm:w-full"} onClick={() => setDialog({})}>
        <CalendarPlus size={16} />Create leave type
      </button>
    </header>
    {notice && <p role="status">{notice}</p>}
    <LoadState query={types} />
    {types.data?.length === 0 && <p>Create a leave type to get started.</p>}
    <div className={cardGrid}>
      {types.data?.map(type => <article key={type.id} className={card}>
        <header className="flex flex-wrap items-center gap-3">
          <span className={codeBadge}>{type.code}</span>
          <h3 className="flex-1 basis-24 text-base font-bold">{type.name}</h3>
          <span className={"inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold " + (type.isActive ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-600")}>
            <span className="size-1.5 rounded-full bg-current" />
            {type.isActive ? "Active" : "Inactive"}
          </span>
        </header>
        {type.description && <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[var(--color-text-secondary)]">{type.description}</p>}
        <div className="mt-auto pt-5">
          <dl className="divide-y divide-[var(--color-border)] rounded-xl bg-[var(--color-surface-secondary)] px-3 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 py-3">
              <dt className="flex items-center gap-2 text-xs text-[var(--color-text-secondary)]"><WalletCards size={15} />Pay status</dt>
              <dd className="font-semibold">{type.isPaid ? "Paid" : "Unpaid"}</dd>
            </div>
            {[["Half days", type.allowHalfDay], ["Short leave", type.allowShortLeave], ["Hourly leave", type.allowHourlyLeave]]
              .map(([label, allowed]) => <div key={label} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <dt className="flex items-center gap-2 text-xs text-[var(--color-text-secondary)]"><Clock3 size={15} />{label}</dt>
                <dd className="font-semibold">{allowed ? "Allowed" : "Disabled"}</dd>
              </div>)}
          </dl>
          <div className="mt-5 flex flex-wrap gap-2">
            <button className={action + " inline-flex min-h-11 flex-1 items-center justify-center gap-2"} onClick={() => setDialog({ type })}>
              <PencilLine size={15} />Edit<span className="sr-only"> {type.name}</span>
            </button>
            <button className={"inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border px-3 text-xs font-semibold " +
              (type.isActive ? "border-rose-200 text-rose-700 hover:bg-rose-50" : "border-emerald-200 text-emerald-800 hover:bg-emerald-50")}
              onClick={() => setDialog({ type, toggle: true })}>
              <Power size={15} />{type.isActive ? "Deactivate" : "Reactivate"}<span className="sr-only"> {type.name}</span>
            </button>
          </div>
        </div>
      </article>)}
    </div>
    {dialog && <LeavePolicyModal {...dialog} onClose={() => setDialog(null)} onSaved={text => { setNotice(text); setDialog(null); }} />}
  </section>;
}

export function LeaveBalances(props) {
  return <CompanyTimeBoundary><LeaveBalancesContent {...props} /></CompanyTimeBoundary>;
}

function LeaveBalancesContent() {
  const { timezone } = useWorkspace();
  const employees = useReportingManagersQuery();
  const types = useLeaveTypeOptionsQuery();
  const [employeeId, setEmployee] = useState("");
  const [period, setPeriod] = useState(() => officeDate(timezone).slice(0, 4));
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState("");
  const year = Number(period);
  const valid = Number.isInteger(year) && year >= 2000 && year <= 2100;
  const query = useLeaveBalancesQuery({ employeeId, year }, { skip: !employeeId || !valid });
  const data = query.currentData;
  const balances = new Map(data?.balances.map(b => [b.leaveType.id, b]));
  const paid = types.data?.filter(t => t.isPaid && (t.isActive || balances.has(t.id))) || [];

  return <section className={panel}>
    <header className="flex items-start gap-3">
      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[var(--color-primary)] text-[var(--color-accent)]"><WalletCards size={22} /></span>
      <div>
        <h2 className="text-xl font-bold">Yearly leave balances</h2>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">Select an employee to manage paid leave. Unpaid leave requires no allocation.</p>
      </div>
    </header>
    <div className="grid gap-4 rounded-2xl bg-[var(--color-surface-secondary)] p-4 text-sm font-semibold sm:grid-cols-[minmax(0,2fr)_minmax(9rem,1fr)] [&_.form-control]:bg-white">
      <label className="min-w-0"><span className="flex items-center gap-2"><UserRound size={15} />Employee</span><select className={field} value={employeeId} onChange={e => { setEmployee(e.target.value); setNotice(""); }}>
        <option value="">{employees.data?.length === 0 ? "No active employees" : "Select employee"}</option>
        {employees.data?.map(e => <option key={e.id} value={e.id}>{e.fullName} ({e.employeeCode})</option>)}
      </select></label>
      <label><span className="flex items-center gap-2"><CalendarDays size={15} />Calendar year</span><input type="number" className={field} min="2000" max="2100" value={period}
        onChange={e => { setPeriod(e.target.value); setNotice(""); }} /></label>
    </div>
    {!valid && <p role="alert">Enter a year from 2000 to 2100.</p>}
    {notice && <p role="status">{notice}</p>}
    <LoadState query={employees} />
    <LoadState query={types} />
    {employeeId && valid && <LoadState query={query} />}
    {employeeId && valid && data && types.data && !query.error && !types.error && <>
      {!paid.length && <p>No paid leave types available.</p>}
      <div className={cardGrid}>
        {paid.map(type => <BalanceCard key={type.id} type={type} balance={balances.get(type.id)}
          disabled={query.isFetching || types.isFetching} onEdit={() => setEditing({ type, balance: balances.get(type.id) })} />)}
      </div>
    </>}
    {editing && <LeaveBalanceAdjustmentModal {...editing} employee={data.employee} year={year}
      onClose={() => setEditing(null)} onSaved={text => { setNotice(text); setEditing(null); }} />}
  </section>;
}
