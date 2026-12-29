import { useState } from "react";
import { CalendarDays, Plus } from "lucide-react";
import { useWorkspace } from "../context/WorkspaceContext";
import { hasPermission, PERMISSIONS } from "../auth/permissions";
import { useReportingManagersQuery } from "../services/workforce";
import { useGetDepartmentOptionsQuery } from "../services/departmentApi";
import { useLeaveRequestsQuery, useLeaveTypeOptionsQuery } from "../services/leaveApi";
import { action, field } from "../components/DirectoryDialog";
import { LeaveTypes, LeaveBalances } from "../components/leaves/LeaveSettings";
import LeaveTable from "../components/leaves/LeaveTable";
import { ApplyLeave, ReviewLeave } from "../components/leaves/RequestDialogs";

const button = "rounded-xl border border-[var(--color-border)] px-3 py-2 text-sm font-semibold disabled:opacity-40";

export default function LeaveManagement() {
  const { role } = useWorkspace();
  const [view, setView] = useState("Requests");
  const sections = { Requests: Requests };
  if (hasPermission(role, PERMISSIONS.LEAVES_POLICY_MANAGE)) sections["Leave types"] = LeaveTypes;
  if (hasPermission(role, PERMISSIONS.LEAVES_BALANCE_ADJUST)) sections["Yearly balances"] = LeaveBalances;
  const Section = sections[view] || Requests;
  return <div className="space-y-4 text-[var(--color-text-primary)]">
    <nav aria-label="Leave management" className="flex flex-wrap gap-2">
      {Object.keys(sections).map(name => <button key={name} aria-pressed={Section === sections[name]}
        className={Section === sections[name] ? action : button} onClick={() => setView(name)}>{name}</button>)}
    </nav>
    <Section />
  </div>;
}

function Requests() {
  const { role } = useWorkspace();
  const [filters, setFilters] = useState({});
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState(null);
  const [notice, setNotice] = useState("");
  const employees = useReportingManagersQuery();
  const departments = useGetDepartmentOptionsQuery();
  const types = useLeaveTypeOptionsQuery();
  const invalid = filters.from && filters.to && filters.from > filters.to;
  const list = useLeaveRequestsQuery({ page, filters }, { skip: !!invalid, refetchOnMountOrArgChange: true });
  const total = list.currentData?.meta?.total ?? 0;
  const pages = list.currentData?.meta?.totalPages || 1;
  const options = { employees: employees.data || [], types: types.data || [] };

  function bind(name) {
    return { className: field, value: filters[name] || "", onChange: event => {
      setPage(1);
      setFilters({ ...filters, [name]: event.target.value });
    } };
  }
  function open(value) {
    setNotice("");
    setDialog(value);
  }
  function saved(message) {
    if (dialog.create) {
      setFilters({});
      setPage(1);
    } else if (filters.status && list.currentData?.data.length === 1 && page > 1) {
      setPage(page - 1);
    }
    setNotice(message);
    setDialog(null);
  }
  const controls = { onClose: () => setDialog(null), onSaved: saved };
  return <div className="space-y-5 text-[var(--color-text-primary)]">
    <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-6">
      <div>
        <h1 className="flex items-center gap-3 text-2xl font-bold"><CalendarDays /> Leave Management</h1>
        <p className="mt-2 text-sm text-[var(--color-text-secondary)]">Review leave history and submit requests for employees.</p>
      </div>
      {hasPermission(role, PERMISSIONS.LEAVES_CREATE) && <button className={action + " flex items-center gap-2"}
        disabled={!employees.data || !types.data} onClick={() => open({ create: true })}><Plus size={16} /> Apply leave</button>}
    </header>
    {notice && <p role="status" className="font-semibold">{notice}</p>}
    <section className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-bold">Leave requests {list.currentData && !invalid && "(" + total + ")"}</h2>
        <button className={button} onClick={() => { setFilters({}); setPage(1); }}>Reset filters</button>
      </div>
      <div className="my-5 grid gap-3 text-xs font-semibold sm:grid-cols-2 xl:grid-cols-3">
        <label>Employee<select {...bind("employeeId")}><option value="">All employees</option>
          {options.employees.map(e => <option key={e.id} value={e.id}>{e.fullName} ({e.employeeCode})</option>)}</select></label>
        <label>Department<select {...bind("departmentId")}><option value="">All departments</option>
          {departments.data?.data.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select></label>
        <label>Leave type<select {...bind("leaveTypeId")}><option value="">All types</option>
          {options.types.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
        <label>Status<select {...bind("status")}><option value="">All statuses</option>
          {["Pending", "Approved", "Rejected", "Cancelled"].map(s => <option key={s} value={s.toUpperCase()}>{s}</option>)}</select></label>
        <label>From<input type="date" {...bind("from")} /></label>
        <label>To<input type="date" {...bind("to")} /></label>
      </div>
      {Object.entries({ employees, departments, "leave types": types }).map(([name, query]) => query.error &&
        <p key={name} role="alert">Could not load {name}. <button className="underline" onClick={query.refetch}>Retry</button></p>)}
      {invalid ? <p role="alert">End date must be on or after the start date.</p>
        : list.error ? <p role="alert">{list.error.message} <button className="underline" onClick={list.refetch}>Retry</button></p>
        : !list.currentData ? <p role="status">Loading requests...</p>
        : <>
          <LeaveTable rows={list.currentData.data} onOpen={id => open({ id })} />
          <footer className="mt-4 flex items-center justify-between gap-2 text-xs">
            <button className={button} disabled={page === 1 || list.isFetching} onClick={() => setPage(page - 1)}>Previous</button>
            Page {page} of {pages}
            <button className={button} disabled={page >= pages || list.isFetching} onClick={() => setPage(page + 1)}>Next</button>
          </footer>
        </>}
    </section>
    {dialog?.create && <ApplyLeave {...options} {...controls} />}
    {dialog?.id && <ReviewLeave id={dialog.id} employees={employees} {...controls} />}
  </div>;
}
