import { useRef, useState } from "react";
import { CalendarDays } from "lucide-react";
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
  READY: "bg-amber-100 text-amber-900",
  CLOSED: "bg-emerald-100 text-emerald-900",
  OPEN: "bg-sky-100 text-sky-900",
};
const groups = {
  pendingLeaves: "Pending leave requests",
  missingPunches: "Missing punches",
  missingShifts: "Missing shifts",
  inProgressDays: "In-progress attendance",
};
const panel = "rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]";
const muted = "text-xs text-[var(--color-text-secondary)]";
const monthName = month => new Date(month + "-01").toLocaleDateString("en-GB", {
  month: "long", year: "numeric", timeZone: "UTC",
});
const timestamp = (value, timeZone) => value && new Date(value).toLocaleString("en-GB", { timeZone });
const actor = person => person && [person.fullName, person.email].filter(Boolean).join(" · ");

function Badge({ status }) {
  return <span className={"rounded-full px-3 py-1 text-xs font-semibold " + colors[status]}>{status}</span>;
}

function Blockers({ data }) {
  if (!data) return <p className={muted}>No blocker report supplied.</p>;
  return <div className="grid gap-3 sm:grid-cols-2">
    {Object.entries(groups).map(([key, label]) => {
      const group = data[key];
      if (!group) return null;
      const { count, items = [] } = group;
      return <section key={key} className={panel + " p-3"}>
        <h4 className="flex justify-between gap-2 font-semibold">{label}
          <span className={count ? "text-red-600" : muted}>{count}</span>
        </h4>
        {count > 0 && <p className="text-xs text-red-600">Blocks closing{items.length < count && " · Showing " + items.length + " of " + count}</p>}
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
  return <div role="alert" className="space-y-2 text-sm">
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
      <h3 className="font-bold">{monthName(month)} <Badge status={row.status} /></h3>
      {(closed ? role === ROLES.SUPER_ADMIN : row.status === "READY") &&
        <button className={action} disabled={refreshing || query.isFetching} onClick={() => setConfirm(true)}>
          {closed ? "Reopen Month" : "Close Month"}
        </button>}
    </div>
    <h4 className="font-semibold">Attendance readiness</h4>
    <p className={muted}>{closed ? "Attendance changes are locked." : row.status === "OPEN"
      ? "Closing is available after the month ends." : "The month has ended. Closing requires all blockers to be cleared."}</p>
    <Blockers data={row.blockers} />
    <h4 className="font-semibold">Month history · {timezone}</h4>
    <dl className="grid gap-4 sm:grid-cols-3">{Object.entries(metadata).map(([label, value]) =>
      <div key={label}><dt className={muted}>{label}</dt><dd className="whitespace-pre-wrap break-words">{value || "—"}</dd></div>)}</dl>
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
    <PageHeader section="Workforce management" icon={CalendarDays} title="Month Closing"
      description="Review attendance blockers and finalize each month.">
      <button className={action} disabled={list.isFetching} onClick={() => { select(""); list.refetch(); }}>
        {list.isFetching ? "Refreshing…" : "Refresh"}
      </button>
    </PageHeader>
    <div className={panel + " flex flex-wrap gap-4 p-4"}>
      <label>Year<select className={field} value={year} onChange={e => change(setYear, e.target.value)}>
        {Array.from({ length: 101 }, (_, i) => <option key={i}>{2000 + i}</option>)}
      </select></label>
      <label>Status<select className={field} value={status} onChange={e => change(setStatus, e.target.value)}>
        <option value="">All statuses</option>{Object.keys(colors).map(key => <option key={key}>{key}</option>)}
      </select></label>
    </div>
    {notice && <p role="status" className="rounded-xl bg-emerald-100 p-3 text-emerald-900">{notice}</p>}
    {list.error ? <Failure error={list.error} retry={list.refetch} /> : !rows ? <p role="status">Loading months…</p>
      : !rows.length ? <p>No matching months for {year}.</p> :
      <div className={panel + " divide-y divide-[var(--color-border)]"}>
        {rows.map(row => <section key={row.month}>
          <button className="flex w-full flex-wrap items-center gap-3 p-4 text-left hover:bg-[var(--color-surface-hover)]"
            aria-expanded={selected === row.month} onClick={() => select(selected === row.month ? "" : row.month)}>
            <strong className="w-36">{monthName(row.month)}</strong><Badge status={row.status} />
            {row.closedAt && <span className={muted}>Last closed {timestamp(row.closedAt, timezone)} {row.closedBy?.fullName}</span>}
            <span className="ml-auto font-semibold">{selected === row.month ? "Hide details" : "View details"}</span>
          </button>
          {selected === row.month && <div className="bg-[var(--color-surface-secondary)] p-4 sm:p-6">
            <Details month={row.month} {...{ role, timezone, notify }} refreshing={list.isFetching} />
          </div>}
        </section>)}
      </div>}
  </div>;
}
