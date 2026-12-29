import { CalendarDays, Clock3, Coffee, Fingerprint, LogIn, LogOut, RotateCcw, ScanLine, Timer } from "lucide-react";
import DirectoryDialog from "../DirectoryDialog";
import { useShiftPunchesQuery, useAttendanceDetailQuery } from "../../services/attendanceApi";
import { officeDate } from "../../services/attendanceData";
import { punchShift, punchHistory, checkout, phase, shiftEnd, label, leaveLabel, punchTime } from "../../services/attendanceRecords";
import "./AttendanceDetails.css";

function PunchDay({ row }) {
  const scope = punchShift(row);
  const { currentData, error, refetch, fulfilledTimeStamp } = useShiftPunchesQuery(scope, {
    skip: !scope.employeeId, pollingInterval: 60000,
  });
  if (!scope.employeeId) return <p>Employee unavailable.</p>;
  if (error) return <p role="alert">Could not load punches. <button onClick={refetch} className="underline">Retry</button></p>;
  if (!currentData) return <p role="status">Loading history...</p>;
  const finalized = scope.endsAt != null ? fulfilledTimeStamp >= scope.endsAt : scope.date < officeDate();
  return <PunchTimeline entries={currentData.filter(entry => !entry.isIgnored)} date={scope.date} shift={row.shift} finalized={finalized} selectedId={row.id} />;
}

const icons = { in: LogIn, out: LogOut, break: Coffee, return: RotateCcw, repeat: ScanLine };
const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
const dateText = date => date ? dateFormat.format(new Date(date)) : "--";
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
  const { events, completed, breaks, breakMinutes } = punchHistory(entries || [], finalized, shift);
  const nextDay = Date.parse(date + "T00:00:00+05:30") + 86400000;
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
            <time dateTime={entry.punchedAt}>{punchTime(entry)}
              {Date.parse(entry.punchedAt) >= nextDay && <small>Next day</small>}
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
      <strong>IST</strong>
    </div>
    <Metrics items={punch ? [["Punch time", punchTime(row)], ["Method", label(row.method)], ["Source", label(row.source)]]
      : [["Check-in", row.checkInTime], ["Last punch", row.lastPunchTime], ["Check-out", checkout(row)]]} />
    {!punch && leaveLabel(row) && <p className="form-hint mt-3">{leaveLabel(row)}{row.leaveRequestId && <small>Request ID / {row.leaveRequestId}</small>}</p>}
  </section>;
}

export default function RecordDetails({ collection, id, onClose, onCorrect }) {
  const { currentData: row, error, refetch } = useAttendanceDetailQuery({ collection, id }, { pollingInterval: 60000 });
  const punch = collection === "punches";
  return <DirectoryDialog section="Attendance" title={punch ? "Punch Details" : "Attendance Details"} icon={punch ? Fingerprint : Clock3} onClose={onClose}>
    {error ? <p className="dialog-content" role="alert">{error.message} <button onClick={refetch} className="underline">Retry</button></p> :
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
            <p className="log-sub mt-3">Shift end / {shiftEnd(row)} IST</p>
          </>}
        </section>
        {punch && onCorrect && <button className="primary-action rounded-xl bg-[var(--color-primary)] text-[var(--color-accent)]"
          onClick={() => onCorrect(row.isIgnored ? "restore" : "ignore", row)}>
          {row.isIgnored ? "Restore Punch" : "Ignore Punch"}
        </button>}
      </div>}
  </DirectoryDialog>;
}
