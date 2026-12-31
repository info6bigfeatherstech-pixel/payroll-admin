import { useRef, useState } from "react";
import { CalendarDays, ChevronDown, CircleCheck, CircleAlert, History, RefreshCw } from "lucide-react";
import PageHeader from "../components/PageHeader";
import DirectoryDialog, { action, field, FormActions } from "../components/DirectoryDialog";
import { ROLES } from "../auth/permissions";
import { useWorkspace } from "../context/WorkspaceContext";
import { officeDate } from "../services/attendanceData";
import { canReadMonths, validMonthText } from "../services/attendanceMonths";
import {
  useAttendanceMonthsQuery, useAttendanceMonthDetailQuery, useCloseMonthMutation, useReopenMonthMutation,
} from "../services/attendanceApi";

const colors = {
  READY: "bg-violet-100 text-violet-900",
  CLOSED: "bg-emerald-100 text-emerald-900",
  OPEN: "bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]",
};
const groups = {
  pendingLeaves: "Pending leave requests",
  missingPunches: "Missing punches",
  missingShifts: "Missing shifts",
  inProgressDays: "In-progress attendance",
};
const panel = "rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]";
const columns = "grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 px-3 sm:gap-4 sm:px-4 md:grid-cols-[minmax(10rem,1fr)_6rem_minmax(10rem,1.25fr)_8rem]";
const muted = "text-xs text-[var(--color-text-secondary)]";
const monthName = month => new Date(month + "-01").toLocaleDateString("en-GB", {
  month: "long", year: "numeric", timeZone: "UTC",
});
const timestamp = (value, timeZone) => value && new Date(value).toLocaleString("en-GB", { timeZone });
const actor = person => person && [person.fullName, person.email].filter(Boolean).join(" · ");

function Badge({ status }) {
  return <span className={"inline-block rounded px-2 py-0.5 text-[11px] font-bold tracking-wide " + colors[status]}>{status}</span>;
}

function Blockers({ data }) {
  if (!data) return <p className={muted}>No blocker report supplied.</p>;
  return <div className="grid gap-3 sm:grid-cols-2">
    {Object.entries(groups).map(([key, label]) => {
      const group = data[key];
      if (!group) return null;
      const { count, items = [] } = group;
      return <section key={key} className={panel + " min-w-0 break-words p-3"}>
        <h4 className="flex items-center gap-2 text-[13px] font-semibold">
          {count ? <CircleAlert aria-hidden="true" size={16} className="shrink-0 text-red-600" />
            : <CircleCheck aria-hidden="true" size={16} className="shrink-0 text-emerald-700" />}
          {label}
          <span className={"ml-auto rounded px-2 py-0.5 text-xs " + (count ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-800")}>{count}</span>
        </h4>
        {count > 0 && <p className="mt-1 text-xs text-red-700">Blocks closing{items.length < count && " · Showing " + items.length + " of " + count}</p>}
        <ul className="max-h-48 divide-y divide-[var(--color-border)] overflow-auto text-xs">
          {items.map(item => {
            const employee = item.employee ?? item;
            return <li key={item.id} className="py-2">
              {[employee.employeeCode, employee.fullName, item.date, [item.from, item.to].filter(Boolean).join(" – ")].filter(Boolean).join(" · ")}
            </li>;
          })}
        </ul>
      </section>;
    })}
  </div>;
}

function Failure({ error, retry }) {
  return <div role="alert" className="space-y-2 rounded-md border border-red-200 bg-red-50 p-4 text-sm">
    <p className="text-red-600">{error.message || "Unable to load attendance months."}</p>
    {error.details?.failedEmployeeIds?.length > 0 && <p>Failed employee IDs: {error.details.failedEmployeeIds.join(", ")}</p>}
    {error.details?.blockers && <Blockers data={error.details.blockers} />}
    {retry && <button className="underline" onClick={retry}>Retry</button>}
  </div>;
}



export function Confirmation({ record, role, dismiss, complete }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState(null);
  const lock = useRef(false);
  const [close, closing] = useCloseMonthMutation();
  const [reopen, reopening] = useReopenMonthMutation();
  const { month, status } = record;
  const opening = status === "CLOSED";
  if (opening ? role !== ROLES.SUPER_ADMIN : status !== "READY" || !canReadMonths(role)) return null;
  const busy = closing.isLoading || reopening.isLoading;
  const valid = validMonthText(value, opening);
  const title = opening ? "Reopen Month" : "Close Month";
  async function submit(event) {
    event.preventDefault();
    if (!valid || lock.current) return;
    lock.current = true;
    setError(null);
    try {
      await (opening ? reopen({ month, reason: value }) : close({ month, note: value })).unwrap();
      complete(monthName(month) + (opening ? " reopened." : " closed."));
    } catch (failure) {
      setError(failure);
      lock.current = false;
    }
  }
  return <DirectoryDialog title={title} section="Attendance" icon={CalendarDays} busy={busy} onClose={dismiss}>
    <form onSubmit={submit}>
      <div className="space-y-4 p-5">
        <p className="font-semibold">{monthName(month)} <Badge status={status} /></p>
        <p>{opening ? "Reopening allows attendance changes again." : "Closing recalculates attendance, checks blockers and locks changes for this month."}</p>
        <label className="block">{opening ? "Reopening reason (required)" : "Closing note (optional)"}
          <textarea className={field} rows={3} disabled={busy} required={opening}
            value={value} onChange={event => setValue(event.target.value)} />
          <span className={valid ? muted : "text-xs text-red-600"}>Use 5–500 characters. {value.trim().length}/500</span>
        </label>
        {error && <Failure error={error} />}
      </div>
      <FormActions busy={busy} disabled={!valid} onClose={dismiss}>{busy ? "Saving…" : "Confirm " + title}</FormActions>
    </form>
  </DirectoryDialog>;
}

function Details({ month, role, timezone, notify, refreshing }) {
  const query = useAttendanceMonthDetailQuery(month);
  const [confirm, setConfirm] = useState(false);
  const row = query.currentData;
  if (query.error) return <Failure error={query.error} retry={query.refetch} />;
  if (!row) return <p role="status">Loading month details…</p>;
  const metadata = {
    "Start date": row.from, "End date": row.to, "Stored status": row.storedStatus,
    "Closed at": timestamp(row.closedAt, timezone), "Closed by": actor(row.closedBy), "Closing note": row.closeNote,
    "Reopened at": timestamp(row.reopenedAt, timezone), "Reopened by": actor(row.reopenedBy), "Reopening reason": row.reopenReason,
  };
  const closed = row.status === "CLOSED";
  return <div className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h3 className="flex flex-wrap items-center gap-3 text-base font-semibold">{monthName(month)} <Badge status={row.status} /></h3>
      {(closed ? role === ROLES.SUPER_ADMIN : row.status === "READY") &&
        <button className={action} disabled={refreshing || query.isFetching} onClick={() => setConfirm(true)}>
          {closed ? "Reopen Month" : "Close Month"}
        </button>}
    </div>
    <div>
      <h4 className="mb-1 font-semibold">Attendance readiness</h4>
    <p className={muted}>{closed ? "Attendance changes are locked." : row.status === "OPEN"
      ? "Closing is available after the month ends." : "The month has ended. Closing requires all blockers to be cleared."}</p>
    </div>
    <Blockers data={row.blockers} />
    <h4 className="flex items-center gap-2 font-semibold"><History size={16} aria-hidden="true" /> Month history <span className={muted}>{timezone}</span></h4>
    <dl className={panel + " grid gap-4 p-4 sm:grid-cols-3"}>{Object.entries(metadata).map(([label, value]) =>
      <div key={label} className="min-w-0"><dt className={muted}>{label}</dt><dd className="mt-1 whitespace-pre-wrap break-words text-[13px]">{value || "—"}</dd></div>)}</dl>
    {confirm && <Confirmation record={row} role={role} dismiss={() => setConfirm(false)}
      complete={message => { setConfirm(false); notify(message); }} />}
  </div>;
}

export default function MonthClosing() {
  const { role, timezone } = useWorkspace();
  const [year, setYear] = useState(() => officeDate(timezone).slice(0, 4));
  const [status, setStatus] = useState("");
  const [selected, select] = useState("");
  const [notice, notify] = useState("");
  const allowed = canReadMonths(role);
  const list = useAttendanceMonthsQuery(year, { skip: !allowed });
  if (!allowed) return <p role="alert">Access denied.</p>;
  const rows = list.currentData?.filter(row => !status || row.status === status);
  function change(setter, value) {
    setter(value);
    select("");
    notify("");
  }
  return <div className="space-y-4 text-sm text-[var(--color-text-primary)]">
    <PageHeader section="Attendance" icon={CalendarDays} title="Month Closing"
      description="Review attendance blockers and finalize each month.">
      <button className={action + " inline-flex items-center gap-2"} disabled={list.isFetching} onClick={() => { select(""); list.refetch(); }}>
        <RefreshCw size={15} aria-hidden="true" className={list.isFetching ? "animate-spin motion-reduce:animate-none" : ""} />
        {list.isFetching ? "Refreshing…" : "Refresh"}
      </button>
    </PageHeader>
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="text-base font-semibold">Attendance months</h2>
        <p className={muted}>Select a month to review blockers and closing history.</p>
      </div>
      <label className="flex items-center gap-2 text-xs font-semibold text-[var(--color-text-secondary)]">
        Year
        <select className="rounded-md px-3 text-sm" value={year} onChange={e => change(setYear, e.target.value)}>
          {Array.from({ length: 101 }, (_, i) => <option key={i}>{2000 + i}</option>)}
        </select>
      </label>
    </div>
    <div className="page-tabs" role="group" aria-label="Filter months by status">
      {[["", "All months"], ["OPEN", "Open"], ["READY", "Ready"], ["CLOSED", "Closed"]].map(([key, label]) =>
        <button key={key} aria-pressed={status === key} onClick={() => { if (status !== key) change(setStatus, key); }}>
          {label}
          {list.currentData && !list.error && <span className={"ml-2 rounded px-1.5 py-0.5 text-xs tabular-nums " +
            (status === key ? "bg-[var(--color-accent-light)]" : "bg-[var(--color-surface-hover)]")}>
            {list.currentData.filter(row => !key || row.status === key).length}
          </span>}
        </button>)}
    </div>
    {notice && <p role="status" className="rounded-xl bg-emerald-100 p-3 text-emerald-900">{notice}</p>}
    {list.error ? <Failure error={list.error} retry={list.refetch} /> : !rows ? <p role="status">Loading months…</p>
      : !rows.length ? <div className={panel + " grid justify-items-center gap-2 py-10"}>
        <CalendarDays size={26} className="text-[var(--color-text-muted)]" aria-hidden="true" />
        <p role="status">No matching months for {year}.</p>
        {status && <button className="font-semibold text-[var(--color-accent-dark)]" onClick={() => change(setStatus, "")}>Show all months</button>}
      </div> :
      <div className={panel + " divide-y divide-[var(--color-border)]"}>
        <div aria-hidden="true" className={columns + " hidden rounded-t-md bg-[var(--color-surface-secondary)] py-2.5 text-xs font-semibold text-[var(--color-text-secondary)] md:grid"}>
          <span>Month</span><span>Status</span><span>Last closed ({timezone})</span><span className="text-right">Details</span>
        </div>
        {rows.map(row => <section key={row.month}>
          <button className={columns + " w-full py-3 text-left hover:bg-[var(--color-surface-hover)] aria-expanded:bg-[var(--color-accent-light)]"}
            aria-expanded={selected === row.month} onClick={() => select(selected === row.month ? "" : row.month)}>
            <span className="flex items-center gap-3 font-semibold">
              <CalendarDays size={17} aria-hidden="true" className="hidden shrink-0 text-[var(--color-accent-dark)] sm:block" />
              {monthName(row.month)}
            </span>
            <span><Badge status={row.status} /></span>
            <span className={muted + " col-span-3 row-start-2 min-w-0 break-words md:col-span-1 md:row-auto" + (row.closedAt ? "" : " hidden md:block")}>
              {row.closedAt ? <>
                <span className="md:sr-only">Last closed </span>{timestamp(row.closedAt, timezone)}
                {row.closedBy?.fullName && <span className="block">{row.closedBy.fullName}</span>}
              </> : "- "}
            </span>
            <span className="flex items-center justify-end gap-1 text-xs font-semibold text-[var(--color-accent-dark)]">
              <span className="sr-only sm:not-sr-only">{selected === row.month ? "Hide details" : "View details"}</span>
              <ChevronDown aria-hidden="true" size={16} className={selected === row.month ? "rotate-180" : ""} />
            </span>
          </button>
          {selected === row.month && <div className="border-t border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-3 sm:p-5">
            <Details month={row.month} {...{ role, timezone, notify }} refreshing={list.isFetching} />
          </div>}
        </section>)}
      </div>}
  </div>;
}
