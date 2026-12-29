import { officeDate } from "../services/attendanceData";
import { useState } from "react";
import { CalendarClock, Plus, UserPlus, Pencil, Power, ChevronLeft, ChevronRight } from "lucide-react";
import { useWorkspace } from "../context/WorkspaceContext";
import { hasPermission, PERMISSIONS } from "../auth/permissions";
import { useCurrentShiftQuery, useShiftOptionsQuery, useShiftPageQuery } from "../services/shifts";
import { useReportingManagersQuery, useSearch } from "../services/workforce";
import ShiftDialog from "../components/ShiftDialog";

const control = "min-w-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2.5 text-sm text-[var(--color-text-secondary)] outline-none focus:border-[var(--color-accent-dark)]";
const iconButton = "rounded-lg p-2 hover:bg-[var(--color-surface-hover)] disabled:opacity-40";
const cell = "px-5 py-4";
const muted = "mt-1 text-xs text-[var(--color-text-muted)]";

function ShiftRow({ shift, manage, open }) {
  return <tr className="hover:bg-[var(--color-surface-hover)]">
    <td className={cell}>
      <button className="font-semibold hover:underline" onClick={() => open({ mode: "view", shift })}>{shift.name}</button>
      <p className={muted}>{shift.code}</p>
    </td>
    <td className={cell}>{shift.startTime} - {shift.endTime}{shift.crossesMidnight && <p className={muted}>Next day</p>}</td>
    <td className={cell}>{shift.graceMinutes} min</td>
    <td className={cell}>{shift.breakMinutes} min</td>
    <td className={cell}>{shift.weeklyOffNames.map(day => day.slice(0, 3)).join(", ") || "None"}</td>
    <td className={cell}><span className={"rounded-full px-3 py-1 text-xs font-semibold " + (shift.isActive ?
      "bg-[var(--color-success-bg)] text-[var(--color-success)]" : "bg-[var(--color-surface-secondary)] text-[var(--color-text-muted)]")}>
      {shift.isActive ? "Active" : "Inactive"}</span></td>
    {manage && <td className={cell}>
      <div className="flex gap-1">
        {shift.isActive && <button title="Assign shift" aria-label={"Assign " + shift.name} className={iconButton} onClick={() => open({ mode: "assign", shift })}><UserPlus size={16} /></button>}
        <button title="Edit shift" aria-label={"Edit " + shift.name} className={iconButton + " text-[var(--color-info)]"} onClick={() => open({ mode: "edit", shift })}><Pencil size={16} /></button>
        <button title={shift.isActive ? "Deactivate shift" : "Activate shift"} aria-label={(shift.isActive ? "Deactivate " : "Activate ") + shift.name}
          className={iconButton + (shift.isActive ? " text-[var(--color-danger)]" : " text-[var(--color-success)]")}
          onClick={() => open({ mode: shift.isActive ? "deactivate" : "activate", shift })}><Power size={16} /></button>
      </div>
    </td>}
  </tr>;
}

function AssignmentRow({ item }) {
  const today = officeDate();
  return <tr>
    <td className={cell}><strong>{item.employee.fullName}</strong><p className={muted}>{item.employee.employeeCode}</p></td>
    <td className={cell}>{item.shift.name}<p className={muted}>{item.shift.startTime} - {item.shift.endTime}</p></td>
    <td className={cell}>{item.effectiveFrom}</td>
    <td className={cell}>{item.effectiveTo || "Open-ended"}</td>
    <td className={cell}>{item.effectiveFrom > today ? "Scheduled" : item.effectiveTo && item.effectiveTo < today ? "Ended" : "Current"}</td>
  </tr>;
}

function ShiftList({ assignments, manage, open }) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [employeeId, setEmployee] = useState("");
  const [shiftId, setShift] = useState("");
  const term = useSearch(search);
  const people = useReportingManagersQuery(undefined, { skip: !assignments });
  const shifts = useShiftOptionsQuery(undefined, { skip: !assignments });
  const [date, setDate] = useState(officeDate);
  const current = useCurrentShiftQuery({ employeeId, date }, { skip: !employeeId || !date, refetchOnMountOrArgChange: true });
  const filter = assignments ? { ...(employeeId && { employeeId }), ...(shiftId && { shiftId }) } :
    { ...(term && { search: term }), ...(status && { isActive: status }) };
  const { currentData, error, isFetching, refetch } = useShiftPageQuery({ assignments, page, pageSize: 10, ...filter }, { refetchOnMountOrArgChange: true });
  const headers = assignments ? ["Employee", "Shift", "From", "To", "Status"] :
    ["Shift", "Hours", "Grace", "Break", "Weekly off", "Status", ...(manage ? ["Actions"] : [])];
  const change = setter => event => { setter(event.target.value); setPage(1); };
  const meta = currentData?.meta;
  const selected = current.currentData?.assignment?.shift;
  return <>
    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
      <div><h2 className="text-lg font-bold">{assignments ? "Shift Assignments" : "All Shifts"}</h2>
        <p className={muted}>{assignments ? "View current, past and scheduled employee shifts." : "Select a shift name to view its details."}</p></div>
      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap">
        {assignments ? <>
          <select className={control + " sm:max-w-64"} aria-label="Filter by employee" value={employeeId} onChange={change(setEmployee)}>
            <option value="">All employees</option>
            {people.data?.map(person => <option key={person.id} value={person.id}>{person.fullName} ({person.employeeCode})</option>)}
          </select>
          <select className={control + " sm:max-w-56"} aria-label="Filter by shift" value={shiftId} onChange={change(setShift)}>
            <option value="">All shifts</option>
            {shifts.data?.map(shift => <option key={shift.id} value={shift.id}>{shift.name}</option>)}
          </select>
        </> : <>
          <input type="search" className={control} placeholder="Search name or code" aria-label="Search shifts" maxLength={80} value={search} onChange={change(setSearch)} />
          <select className={control} aria-label="Filter by status" value={status} onChange={change(setStatus)}>
            <option value="">All statuses</option><option value="true">Active</option><option value="false">Inactive</option>
          </select>
        </>}
      </div>
    </div>
    {(people.error || shifts.error) && <p role="alert">Unable to load filters.</p>}
    {assignments && employeeId && <label className="flex items-center gap-3 text-sm">Check shift on
      <input className={control} type="date" value={date} onChange={event => setDate(event.target.value)} />
    </label>}
    {assignments && employeeId && date && <p role="status" className="text-sm font-semibold">Shift on {date}: {current.isFetching ? "Loading..." : current.error ? "Unavailable" :
      selected ? selected.name + " (" + selected.startTime + " - " + selected.endTime + ")" + (current.currentData.isWeeklyOff ? " - Weekly off" : " - Working day") : "Unassigned"}</p>}
    <section className="overflow-hidden rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[800px] text-left text-sm">
          <thead className="border-b border-[var(--color-border)] bg-[var(--color-surface-secondary)] text-xs uppercase tracking-wide text-[var(--color-text-muted)]">
            <tr>{headers.map(label => <th key={label} className={cell}>{label}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {currentData?.data.map(item => assignments ? <AssignmentRow key={item.id} item={item} /> : <ShiftRow key={item.id} shift={item} manage={manage} open={open} />)}
          </tbody>
        </table>
      </div>
      {error ? <p className="p-6 text-center" role="alert">{error.message} <button className="underline" onClick={refetch}>Retry</button></p> :
        !currentData?.data.length && <p className="p-8 text-center text-sm text-[var(--color-text-muted)]">{isFetching ? "Loading..." : assignments ? "No assignments found." : "No shifts found."}</p>}
      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] px-5 py-3 text-xs">
        <span>{meta ? meta.total + (assignments ? " assignments" : " shifts") : ""}</span>
        <div className="flex items-center gap-3">
          <button className={iconButton} aria-label="Previous page" disabled={page === 1 || isFetching} onClick={() => setPage(page - 1)}><ChevronLeft size={16} /></button>
          Page {page} of {meta?.totalPages || 1}
          <button className={iconButton} aria-label="Next page" disabled={!meta || page >= meta.totalPages || isFetching} onClick={() => setPage(page + 1)}><ChevronRight size={16} /></button>
        </div>
      </footer>
    </section>
  </>;
}

export default function Shifts() {
  const { role } = useWorkspace();
  const manage = hasPermission(role, PERMISSIONS.SHIFTS_MANAGE);
  const [dialog, setDialog] = useState(null);
  const [assignments, setAssignments] = useState(false);
  const [message, setMessage] = useState("");
  const open = next => { setDialog(next); setMessage(""); };
  function saved() {
    setMessage(dialog.mode === "assign" ? "Shift assigned." : "Shift saved.");
    setAssignments(dialog.mode === "assign");
    setDialog(null);
  }
  return <div className="space-y-7 text-[var(--color-text-primary)]">
    <section className="relative overflow-hidden rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-4 shadow-sm sm:p-8">
      <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-[var(--color-accent-light)]/70 blur-3xl" />
      <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-lg bg-[var(--color-accent-light)] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[var(--color-accent-dark)]"><CalendarClock size={16} /> Workforce</div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Shift Management</h1>
          <p className="mt-2 text-sm text-[var(--color-text-secondary)]">Review working hours, weekly days off and employee assignments.</p>
        </div>
        {manage && <div className="flex flex-wrap gap-3">
          <button className={control + " flex items-center gap-2 font-semibold"} onClick={() => open({ mode: "assign" })}><UserPlus size={17} />Assign Shift</button>
          <button className="flex items-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 py-3 text-sm font-semibold text-[var(--color-accent)] shadow-sm hover:bg-[var(--color-primary-hover)]" onClick={() => open({ mode: "create" })}><Plus size={17} />Add Shift</button>
        </div>}
      </div>
    </section>
    <div className="inline-flex rounded-xl bg-[var(--color-surface-secondary)] p-1">
      {["Shifts", "Assignments"].map((label, index) => <button key={label} aria-pressed={assignments === !!index}
        onClick={() => { setAssignments(!!index); setMessage(""); }}
        className={"rounded-lg px-4 py-2.5 text-sm font-semibold " + (assignments === !!index ? "bg-[var(--color-surface)] shadow-sm" : "text-[var(--color-text-muted)]")}>{label}</button>)}
    </div>
    {message && <p role="status" className="text-sm font-semibold text-[var(--color-success)]">{message}</p>}
    <ShiftList key={String(assignments)} assignments={assignments} manage={manage} open={open} />
    {dialog && <ShiftDialog {...dialog} onClose={() => setDialog(null)} onSaved={saved} />}
  </div>;
}
