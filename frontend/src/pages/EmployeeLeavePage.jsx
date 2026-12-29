import { useState } from "react";
import { CalendarDays, Plus } from "lucide-react";
import { useWorkspace } from "../context/WorkspaceContext";
import { hasPermission, PERMISSIONS } from "../auth/permissions";
import { officeDate } from "../services/attendanceData";
import { useLeaveRequestsQuery, useLeaveTypeOptionsQuery } from "../services/leaveApi";
import { action, field } from "../components/DirectoryDialog";
import LeaveBalancePanel from "../components/leaves/LeaveBalancePanel";
import { ApplyLeave, ReviewLeave } from "../components/leaves/RequestDialogs";

const button = "rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs font-semibold disabled:opacity-40";
const colors = {
  PENDING: "bg-amber-50 text-amber-800",
  APPROVED: "bg-emerald-50 text-emerald-800",
  REJECTED: "bg-red-50 text-red-800",
  CANCELLED: "bg-slate-100 text-slate-700",
};

export default function EmployeeLeavePage() {
  const { user, role, employeeInactive } = useWorkspace();
  const [year, setYear] = useState(() => officeDate().slice(0, 4));
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [dialog, setDialog] = useState(null);
  const [notice, setNotice] = useState("");
  const types = useLeaveTypeOptionsQuery();
  const { currentData, isFetching, error, refetch } = useLeaveRequestsQuery(
    { own: true, userId: user.id, page, filters: { status } }, { refetchOnMountOrArgChange: true },
  );
  const pages = currentData?.meta?.totalPages || 1;
  const active = types.data?.filter(t => t.isActive) || [];
  function open(value) {
    setNotice("");
    setDialog(value);
  }
  function saved(message, request) {
    if (request) {
      setYear(request.from.slice(0, 4));
      setPage(1);
      setStatus("");
    } else if (status === "PENDING" && currentData?.data.length === 1 && page > 1) {
      setPage(page - 1);
    }
    setDialog(null);
    setNotice(message);
  }
  const controls = { personal: true, onClose: () => setDialog(null), onSaved: saved };

  return <div className="space-y-5 text-[var(--color-text-primary)]">
    <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-6">
      <div>
        <h1 className="flex items-center gap-3 text-2xl font-bold"><CalendarDays /> My leave</h1>
        <p className="mt-2 text-sm text-[var(--color-text-secondary)]">Apply for time off and track your requests.</p>
      </div>
      {hasPermission(role, PERMISSIONS.EMPLOYEE_SELF_LEAVES_CREATE) &&
        <button className={action + " flex items-center gap-2"} disabled={employeeInactive || !active.length || !!types.error}
          onClick={() => open({ create: true })}><Plus size={16} /> Apply leave</button>}
    </header>
    {employeeInactive && <p role="alert">Your employee record is inactive. Contact HR to apply for leave.</p>}
    {types.error ? <p role="alert">{types.error.message} <button className="underline" onClick={types.refetch}>Retry</button></p>
      : types.data && !active.length && <p>No leave types are currently available.</p>}
    {notice && <p role="status" className="font-semibold">{notice}</p>}
    <LeaveBalancePanel userId={user.id} year={year} onYearChange={setYear} types={active} />
    <section className="space-y-4 rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">Request history {currentData && "(" + currentData.meta.total + ")"}</h2>
        <label className="text-xs font-semibold">Status
          <select className={field} value={status} onChange={e => { setPage(1); setStatus(e.target.value); }}>
            <option value="">All statuses</option>
            {["Pending", "Approved", "Rejected", "Cancelled"].map(s => <option key={s} value={s.toUpperCase()}>{s}</option>)}
          </select>
        </label>
      </header>
      {error ? <p role="alert">{error.message} <button className="underline" onClick={refetch}>Retry</button></p>
        : !currentData ? <p role="status">Loading requests...</p> : <>
          {!currentData.data.length && <p>No requests found.</p>}
          {currentData.data.map(row => <article key={row.id} className="flex flex-wrap items-center gap-3 border-t border-[var(--color-border)] pt-4">
            <div className="min-w-0 flex-1 basis-52">
              <h3 className="break-words font-semibold">{row.leaveType.name}</h3>
              <p className="text-sm">{row.from}{row.from !== row.to && " to " + row.to} / {row.days} {row.days === 1 ? "day" : "days"}
                {row.dayPart !== "FULL" && " (" + row.dayPart.toLowerCase().replace("_", " ") + ")"}</p>
              {row.decisionNote && <p className="mt-1 break-words text-sm">Reviewer note: {row.decisionNote}</p>}
            </div>
            <span className={"rounded-full px-3 py-1 text-xs font-semibold capitalize " + colors[row.status]}>{row.status.toLowerCase()}</span>
            <button className={button} onClick={() => open({ id: row.id })}>View details</button>
          </article>)}
          {(pages > 1 || page > 1) && <footer className="flex items-center justify-between gap-2 text-xs">
            <button className={button} disabled={page === 1 || isFetching} onClick={() => setPage(page - 1)}>Previous</button>
            Page {page} of {pages}
            <button className={button} disabled={page >= pages || isFetching} onClick={() => setPage(page + 1)}>Next</button>
          </footer>}
        </>}
    </section>
    {dialog?.create && <ApplyLeave {...controls} types={active} />}
    {dialog?.id && <ReviewLeave {...controls} id={dialog.id} />}
  </div>;
}
