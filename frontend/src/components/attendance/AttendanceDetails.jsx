import { useState } from "react";
import { MonthNotice } from "./MonthGuard";
import { useMonthGuard } from "./useMonthGuard";
import { useWorkspace } from "../../context/WorkspaceContext";
import { CalendarDays, Clock3, Coffee, Fingerprint, LogIn, LogOut, RotateCcw, ScanLine, Timer } from "lucide-react";
import DirectoryDialog from "../DirectoryDialog";
import { useShiftPunchesQuery, useAttendanceDetailQuery } from "../../services/attendanceApi";
import { calendarLabelDate, calendarDate, officeDate } from "../../utils/companyTime";
import { punchShift, punchHistory, checkout, phase, shiftEnd, label, leaveLabel, punchTime } from "../../services/attendanceRecords";
import "./AttendanceDetails.css";

function PunchDay({ row }) {
  const { timezone } = useWorkspace();
  let scope;
  try {
    scope = punchShift(row, timezone);
  } catch (error) {
    return <p role="alert">{error.message}</p>;
  }
  return <ShiftPunches scope={scope} row={row} timezone={timezone} />;
}

function ShiftPunches({ scope, row, timezone }) {
  const { currentData, error, refetch, fulfilledTimeStamp } = useShiftPunchesQuery(scope, {
    skip: !scope.employeeId, pollingInterval: 60000,
  });
  if (!scope.employeeId) return <p>Employee unavailable.</p>;
  if (error) return <p role="alert">Could not load punches. <button onClick={refetch} className="underline">Retry</button></p>;
  if (!currentData) return <p role="status">Loading history...</p>;
  const finalized = scope.endsAt != null ? fulfilledTimeStamp >= scope.endsAt : scope.date < officeDate(timezone);
  return <PunchTimeline entries={currentData.filter(entry => !entry.isIgnored)} date={scope.date} shift={row.shift} finalized={finalized} selectedId={row.id} />;
}

const icons = { in: LogIn, out: LogOut, break: Coffee, return: RotateCcw, repeat: ScanLine };
const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });
const dateText = date => date ? dateFormat.format(calendarLabelDate(date)) : "--";
function minutes(value) {
  if (value == null) return "--";
  if (value < 60) return value + " min";
  return Math.floor(value / 60) + " hr" + (value % 60 ? " " + value % 60 + " min" : "");
}

function Metrics({ items }) {
  return <dl className="log-metrics">{items.map(([name, value]) =>
    <div key={name}><dt>{name}</dt><dd>{value || "--"}</dd></div>)}</dl>;
}

function PunchTimeline({ entries, date, shift, finalized, selectedId }) {
  const { timezone } = useWorkspace();
  const { events, completed, breaks, breakMinutes } = punchHistory(entries || [], finalized, shift, timezone);
  return <section className="log-panel">
    <div className="log-heading">
      <h3><Fingerprint size={17} /> Punch timeline</h3>
      <span>{events.length} {events.length === 1 ? "punch" : "punches"}</span>
    </div>
    {!events.length ? <p className="log-sub">{entries ? "No active punches recorded." : "Timeline unavailable."}</p> : <>
      <ol className="log-events">
        {events.map(entry => {
          const Icon = icons[entry.kind] || Fingerprint;
          const id = entry.punchId ?? entry.id;
          const selected = !!selectedId && id === selectedId;
          const source = [...new Set([entry.method, entry.source].filter(Boolean).map(label))].join(" / ");
          const title = entry.kind === "out" ? "Office check-out" : entry.kind === "return"
            ? entry.title.split(" (")[0] : entry.title;
          return <li key={id} data-kind={entry.kind} aria-current={selected || undefined}>
            <time dateTime={entry.punchedAt}>{punchTime(entry, timezone)}
              {calendarDate(entry.punchedAt, timezone) > date && <small>Next day</small>}
            </time>
            <span className="log-marker"><Icon size={15} aria-hidden="true" /></span>
            <div className="log-event-body">
              <div><strong>{title}</strong>
                {(source || selected) && <small>{[source, selected && "Selected punch"].filter(Boolean).join(" / ")}</small>}
              </div>
              {entry.kind === "return" && <span className="log-duration">{minutes(entry.breakMinutes)}</span>}
            </div>
          </li>;
        })}
      </ol>
      <div className="log-breaks">
        <Coffee size={16} />
        <span>{completed} of {breaks} {breaks === 1 ? "break" : "breaks"} completed</span>
        <strong>{minutes(breakMinutes)} total</strong>
      </div>
      <details className="log-note">
        <summary>How breaks are counted</summary>
        <p>Breaks are estimated from alternating punches. Repeat scans within one minute are shown but excluded from break calculations. {shift?.code === "GENERAL" && "Breaks starting between 1 and 2 PM are marked as lunch."}</p>
      </details>
    </>}
  </section>;
}

function RecordInfo({ row, punch }) {
  const { timezone } = useWorkspace();
  const name = row.employee?.fullName || "Employee";
  const initials = name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase();
  const shift = row.shift;
  const status = punch ? (row.isIgnored ? "Ignored" : "Active") : label(row.status);
  const day = punch ? row.shiftDate || row.officeDate : row.date;
  return <section className="log-panel">
    <div className="log-person">
      <span className="log-avatar">{initials}</span>
      <div><h3>{name}</h3><p className="log-sub">{[row.employee?.employeeCode, row.employee?.department?.name].filter(Boolean).join(" / ")}</p></div>
      <span className="log-status" data-state={punch ? (row.isIgnored ? "IGNORED" : "ACTIVE") : row.status}>{status}</span>
    </div>
    <div className="log-shift">
      <span><CalendarDays size={15} />{dateText(day)}</span>
      <span><Clock3 size={15} />{shift?.name || "Unassigned shift"}{shift?.startTime && " / " + shift.startTime + " - " + shift.endTime}{shift?.crossesMidnight && " (+1 day)"}</span>
      <strong>{timezone}</strong>
    </div>
    <Metrics items={punch ? [["Punch time", punchTime(row, timezone)], ["Method", label(row.method)], ["Source", label(row.source)]]
      : [["Check-in", row.checkInTime], ["Last punch", row.lastPunchTime], ["Check-out", checkout(row)]]} />
    {!punch && leaveLabel(row) && <p className="form-hint mt-3">{leaveLabel(row)}{row.leaveRequestId && <small>Request ID / {row.leaveRequestId}</small>}</p>}
  </section>;
}

export default function RecordDetails({ collection, id, onClose, onCorrect, onMonth }) {
  const { timezone } = useWorkspace();
  const [selection, setSelection] = useState(null);
  const selected = selection?.id === id && collection === "attendance" && onMonth ? selection : null;
  const args = selected ? { collection, employeeId: selected.employee.id, date: selected.date } : { collection, id };
  const { currentData: row, error, refetch } = useAttendanceDetailQuery(args, { pollingInterval: 60000 });
  const employee = selected?.employee || row?.employee;
  const date = selected?.date || row?.date;
  const canFilter = collection === "attendance" && onMonth && employee?.id && date;
  const punch = collection === "punches";
  const guard = useMonthGuard(punch && onCorrect ? row?.shiftDate : undefined);
  const monthAction = canFilter && (
    <button type="button" aria-label="View full month" title="View full month"
      onClick={() => onMonth(employee, date.slice(0, 7))}
      className="flex items-center gap-2 rounded-xl bg-[var(--color-accent)] px-3 py-2 text-xs font-bold text-[var(--color-primary)] hover:brightness-105">
      <CalendarDays size={18} /><span className="hidden sm:inline">Full month</span>
    </button>
  );
  return <DirectoryDialog section="Attendance" headerAction={monthAction} title={punch ? "Punch Details" : "Attendance Details"} icon={punch ? Fingerprint : Clock3} onClose={onClose}>
    {canFilter && <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-5 py-3 text-xs font-semibold">
      <label className="flex flex-wrap items-center gap-3">
        Attendance date
        <input type="date" value={date} max={timezone ? officeDate(timezone) : undefined}
          className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm"
          onChange={event => {
            const input = event.target;
            if (input.value && input.validity.valid) setSelection({ id, employee, date: input.value });
          }} />
      </label>
      {selected && <button type="button" className="text-[var(--color-accent-dark)]" onClick={() => setSelection(null)}>Reset date</button>}
    </div>}
    {error ? <p className="dialog-content" role="alert">{error.message} <button onClick={refetch} className="underline">Retry</button></p> :
      selected && row === null ? <p className="dialog-content" role="status">No attendance record for {employee.fullName} on {dateText(date)}.</p> :
      !row ? <p className="dialog-content" role="status">Loading details...</p> :
      <div className="attendance-log">
        <RecordInfo row={row} punch={punch} />
        {punch && row.isIgnored && <p className="form-hint">This punch is ignored and excluded from the timeline.</p>}
        {punch ? <PunchDay row={row} /> : <PunchTimeline entries={row.punchTimeline} date={row.date} shift={row.shift} finalized={row.isFinalized} />}
        <section className="log-panel">
          <div className="log-heading">
            <h3><Timer size={17} />{punch ? "Device details" : "Time summary"}</h3>
            {!punch && <span>{phase(row)}</span>}
          </div>
          {punch ? <dl className="log-device">{Object.entries({ "Office date": dateText(row.officeDate), Device: row.deviceId, Site: row.siteId, Vendor: row.vendor }).map(([key, value]) =>
            <div key={key}><dt>{key}</dt><dd>{value ?? "--"}</dd></div>)}</dl> : <>
            <Metrics items={[["Scheduled", minutes(row.scheduledMinutes)], ["Worked", minutes(row.workedMinutes)], ["Late arrival", minutes(row.lateMinutes)], ["Early exit", minutes(row.earlyLeaveMinutes)]]} />
            <p className="log-sub mt-3">Shift end / {shiftEnd(row, timezone)} {timezone}</p>
          </>}
        </section>
        {punch && onCorrect && <MonthNotice guard={guard} />}
        {punch && onCorrect && <button disabled={guard.blocked} className="disabled:opacity-50 primary-action rounded-xl bg-[var(--color-primary)] text-[var(--color-accent)]"
          onClick={() => onCorrect(row.isIgnored ? "restore" : "ignore", row)}>
          {row.isIgnored ? "Restore Punch" : "Ignore Punch"}
        </button>}
      </div>}
  </DirectoryDialog>;
}
