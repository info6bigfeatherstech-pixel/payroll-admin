import { dayCharge, leavePartLabel } from "../services/leaveDuration";
import { calendarLabelDate } from "../utils/companyTime";
import CompanyTimeBoundary from "../components/CompanyTimeBoundary";
import PageHeader from "../components/PageHeader";
import { useState } from "react";
import { CalendarDays, ChevronRight, ClipboardList, Inbox, MessageSquareText, Plus } from "lucide-react";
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

const leaveDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", year: "numeric",
});

function HistoryEntry({ row, onOpen }) {
  const { leaveType, from, to, days, status, decisionNote } = row;
  const dates = leaveDate.formatRange(calendarLabelDate(from), calendarLabelDate(to));
  const part = leavePartLabel(row);
  return <article className="history-entry text-sm">
    <h3 className="flex items-center gap-3 font-semibold">
      <span aria-hidden="true" className="grid min-h-10 min-w-10 max-w-20 shrink-0 place-items-center rounded-xl bg-[var(--color-accent-light)] px-2 text-xs font-bold text-[var(--color-accent-dark)]">
        {leaveType.code || <CalendarDays size={18} />}
      </span>
      {leaveType.name}
    </h3>
    <p className="flex items-center gap-2 text-[var(--color-text-secondary)]">
      <CalendarDays size={16} className="shrink-0 text-[var(--color-accent-dark)]" />{dates}
    </p>
    <p className="font-semibold tabular-nums">
      {dayCharge(days)}
      {part && <span className="ml-2 text-xs font-normal text-[var(--color-text-secondary)]">{part}</span>}
    </p>
    <span className={"inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold capitalize " + colors[status]}>
      <span className="size-1.5 rounded-full bg-current" />{status.toLowerCase()}
    </span>
    <button className="inline-flex min-h-10 items-center justify-center gap-1 rounded-xl border border-[var(--color-border-hover)] px-3 text-xs font-semibold hover:bg-[var(--color-accent-light)]"
      onClick={onOpen}>View details<span className="sr-only"> for {leaveType.name}, {dates}</span><ChevronRight size={15} /></button>
    {decisionNote && <div className="col-span-full flex items-start gap-2 rounded-xl bg-[var(--color-surface-secondary)] p-3 text-[var(--color-text-secondary)]">
      <MessageSquareText size={16} className="mt-0.5 shrink-0" />
      <p className="whitespace-pre-wrap"><strong className="mr-2 text-xs text-[var(--color-text-primary)]">Reviewer note</strong>{decisionNote}</p>
    </div>}
  </article>;
}

export default function EmployeeLeavePage(props) {
  return <CompanyTimeBoundary><EmployeeLeavePageContent {...props} /></CompanyTimeBoundary>;
}

function EmployeeLeavePageContent() {
  const { timezone, user, role, employeeInactive } = useWorkspace();
  const [year, setYear] = useState(() => officeDate(timezone).slice(0, 4));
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

  return <div className="space-y-4 text-[var(--color-text-primary)]">
    <PageHeader section="My workspace" icon={CalendarDays} title="My Leave"
      description="Apply for time off and track your requests.">
      {hasPermission(role, PERMISSIONS.EMPLOYEE_SELF_LEAVES_CREATE) &&
        <button className={action + " flex items-center gap-2"} disabled={employeeInactive || !active.length || !!types.error}
          onClick={() => open({ create: true })}><Plus size={16} /> Apply leave</button>}
    </PageHeader>
    {employeeInactive && <p role="alert">Your employee record is inactive. Contact HR to apply for leave.</p>}
    {types.error ? <p role="alert">{types.error.message} <button className="underline" onClick={types.refetch}>Retry</button></p>
      : types.data && !active.length && <p>No leave types are currently available.</p>}
    {notice && <p role="status" className="font-semibold">{notice}</p>}
    <LeaveBalancePanel userId={user.id} year={year} onYearChange={setYear} types={active} />
    <section className="space-y-4 rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="directory-title"><ClipboardList /> Request history {currentData && <span className="rounded-full bg-[var(--color-accent-light)] px-2.5 py-1 text-xs">{currentData.meta.total}</span>}</h2>
        <label className="flex items-center gap-3 text-xs font-semibold [&>select]:mt-0">Status
          <select className={field} value={status} onChange={e => { setPage(1); setStatus(e.target.value); }}>
            <option value="">All statuses</option>
            {["Pending", "Approved", "Rejected", "Cancelled"].map(s => <option key={s} value={s.toUpperCase()}>{s}</option>)}
          </select>
        </label>
      </header>
      {error ? <p role="alert">{error.message} <button className="underline" onClick={refetch}>Retry</button></p>
        : !currentData ? <p role="status">Loading requests...</p> : <>
          {!currentData.data.length ? <p className="grid justify-items-center gap-3 rounded-2xl border border-dashed border-[var(--color-border-hover)] p-8 text-center text-sm">
            <Inbox className="text-[var(--color-accent-dark)]" />No requests found.
          </p> : <div className="personal-leave-history">
            <div className="history-columns" aria-hidden="true">
              <span>Leave type</span><span>Leave dates</span><span>Duration</span><span>Status</span><span>Details</span>
            </div>
            {currentData.data.map(row => <HistoryEntry key={row.id} row={row} onOpen={() => open({ id: row.id })} />)}
          </div>}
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
