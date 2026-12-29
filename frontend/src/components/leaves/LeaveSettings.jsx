import { useState } from "react";
import { action, field } from "../DirectoryDialog";
import { useLeaveBalancesQuery, useLeaveTypeOptionsQuery } from "../../services/leaveApi";
import { useReportingManagersQuery } from "../../services/workforce";
import { officeDate } from "../../services/attendanceData";
import LeavePolicyModal from "./LeavePolicyModal";
import LeaveBalanceAdjustmentModal from "./LeaveBalanceAdjustmentModal";

const panel = "space-y-5 rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5";
const card = "rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-4";
const button = "rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs font-semibold hover:bg-[var(--color-surface-hover)]";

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
      <h1 className="text-xl font-bold">Leave types</h1>
      <button className={action} onClick={() => setDialog({})}>Create leave type</button>
    </header>
    {notice && <p role="status">{notice}</p>}
    <LoadState query={types} />
    {types.data?.length === 0 && <p>Create a leave type to get started.</p>}
    <div className="grid gap-4 lg:grid-cols-2">
      {types.data?.map(type => <article key={type.id} className={card + " space-y-3 break-words"}>
        <div className="flex items-start justify-between gap-3">
          <h2 className="min-w-0 font-bold">{type.name} ({type.code})</h2>
          <span className={"rounded-full px-3 py-1 text-xs font-semibold " + (type.isActive ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-700")}>
            {type.isActive ? "Active" : "Inactive"}
          </span>
        </div>
        <p className="text-sm">{type.isPaid ? "Paid" : "Unpaid"} / {type.allowHalfDay ? "Half days allowed" : "Full days only"}</p>
        {type.description && <p className="text-sm text-[var(--color-text-secondary)]">{type.description}</p>}
        <div className="flex gap-2">
          <button className={button} onClick={() => setDialog({ type })}>Edit</button>
          <button className={button} onClick={() => setDialog({ type, toggle: true })}>{type.isActive ? "Deactivate" : "Reactivate"}</button>
        </div>
      </article>)}
    </div>
    {dialog && <LeavePolicyModal {...dialog} onClose={() => setDialog(null)} onSaved={text => { setNotice(text); setDialog(null); }} />}
  </section>;
}

export function LeaveBalances() {
  const employees = useReportingManagersQuery();
  const types = useLeaveTypeOptionsQuery();
  const [employeeId, setEmployee] = useState("");
  const [period, setPeriod] = useState(() => officeDate().slice(0, 4));
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState("");
  const year = Number(period);
  const valid = Number.isInteger(year) && year >= 2000 && year <= 2100;
  const query = useLeaveBalancesQuery({ employeeId, year }, { skip: !employeeId || !valid });
  const data = query.currentData;
  const balances = new Map(data?.balances.map(b => [b.leaveType.id, b]));
  const paid = types.data?.filter(t => t.isPaid && (t.isActive || balances.has(t.id))) || [];

  return <section className={panel}>
    <h1 className="text-xl font-bold">Yearly leave balances</h1>
    <p className="text-sm">Select an employee to view paid leave. Unpaid leave requires no allocation.</p>
    <div className="grid gap-4 text-sm sm:grid-cols-2">
      <label>Employee<select className={field} value={employeeId} onChange={e => { setEmployee(e.target.value); setNotice(""); }}>
        <option value="">{employees.data?.length === 0 ? "No active employees" : "Select employee"}</option>
        {employees.data?.map(e => <option key={e.id} value={e.id}>{e.fullName} ({e.employeeCode})</option>)}
      </select></label>
      <label>Calendar year<input type="number" className={field} min="2000" max="2100" value={period}
        onChange={e => { setPeriod(e.target.value); setNotice(""); }} /></label>
    </div>
    {!valid && <p role="alert">Enter a year from 2000 to 2100.</p>}
    {notice && <p role="status">{notice}</p>}
    <LoadState query={employees} />
    <LoadState query={types} />
    {employeeId && valid && <LoadState query={query} />}
    {employeeId && valid && data && types.data && !query.error && !types.error && <>
      {!paid.length && <p>No paid leave types available.</p>}
      <div className="grid gap-4 xl:grid-cols-2">
        {paid.map(type => {
          const balance = balances.get(type.id);
          return <article className={card} key={type.id}>
            <h2 className="break-words font-bold">{type.name} ({type.code})</h2>
            <dl className="my-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {["Allocated", "Used", "Pending", "Available"].map(label => <div key={label}>
                <dt className="text-xs">{label}</dt>
                <dd className="text-xl font-bold">{balance?.[label.toLowerCase()] ?? 0}</dd>
              </div>)}
            </dl>
            {type.isActive ? <button className={action} disabled={query.isFetching || types.isFetching}
              onClick={() => setEditing({ type, balance })}>{balance ? "Update allocation" : "Allocate days"}</button>
              : <p className="text-xs">Inactive leave type</p>}
          </article>;
        })}
      </div>
    </>}
    {editing && <LeaveBalanceAdjustmentModal {...editing} employee={data.employee} year={year}
      onClose={() => setEditing(null)} onSaved={text => { setNotice(text); setEditing(null); }} />}
  </section>;
}
