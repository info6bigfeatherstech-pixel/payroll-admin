import PunchFields from "./PunchFields";
import { useState } from "react";
import { Calculator, Clock3, Fingerprint } from "lucide-react";
import DirectoryDialog, { field, FormActions } from "../DirectoryDialog";
import { useShiftPunchesQuery, useAttendanceDetailQuery, useCalculateAttendanceMutation, useManualPunchMutation } from "../../services/attendanceApi";
import { useReportingManagersQuery } from "../../services/workforce";
import { useGetDepartmentOptionsQuery } from "../../services/departmentApi";
import { officeDate } from "../../services/attendanceData";
import { punchShift, punchHistory, checkout, phase, shiftEnd, calculationBody, duration, label, leaveLabel, manualBody, punchTime } from "../../services/attendanceRecords";

function PunchDay({ row }) {
  const scope = punchShift(row);
  const { currentData, error, refetch, fulfilledTimeStamp } = useShiftPunchesQuery(scope, {
    skip: !scope.employeeId, pollingInterval: 60000,
  });
  if (!scope.employeeId) return <p>Employee unavailable.</p>;
  if (error) return <p role="alert">Could not load punches. <button onClick={refetch} className="underline">Retry</button></p>;
  if (!currentData) return <p role="status">Loading history...</p>;
  const finalized = scope.endsAt != null ? fulfilledTimeStamp >= scope.endsAt : scope.date < officeDate();
  return <PunchTimeline entries={currentData.filter(entry => !entry.isIgnored)} date={scope.date} shift={row.shift} finalized={finalized} />;
}
function PunchTimeline({ entries, date, shift, finalized }) {
  if (!entries?.length) return <p className="my-4 text-sm">{entries ? "No punches recorded." : "Timeline unavailable."}</p>;
  const { events, completed, breaks, breakMinutes } = punchHistory(entries, finalized, shift);
  return <section className="my-5 border-y border-[var(--color-border)] py-4">
    <h3 className="font-bold">{shift?.name || "Shift"} · {date} (IST)</h3>
    <div className="my-3 rounded-xl bg-[var(--color-surface-secondary)] p-3 text-sm">
      <strong>{events.length} punches · {breaks} breaks · {completed} completed</strong>
      <p className="mt-1">Completed break time · {duration(breakMinutes)}</p>
      <p className="mt-2 text-xs text-[var(--color-text-secondary)]">
        Breaks are estimated from alternating punches. {shift?.code === "GENERAL" && "General shift breaks starting between 1 and 2 PM are labeled lunch."}
        Repeat scans within a minute are excluded.
      </p>
    </div>
    <ol className="ml-2 border-l border-[var(--color-border)]">
      {events.map(entry => <li key={entry.punchId ?? entry.id} className="relative pb-3 pl-4 text-sm">
        <span className="absolute -left-1 top-1.5 h-2 w-2 rounded-full bg-[var(--color-accent-dark)]" />
        <strong><time dateTime={entry.punchedAt}>{punchTime(entry)}{Date.parse(entry.punchedAt) >= Date.parse(date + "T00:00:00+05:30") + 86400000 && " (+1 day)"}</time> · {entry.title}</strong>
        <p className="text-xs text-[var(--color-text-secondary)]">{label(entry.method)} / {label(entry.source)}</p>
      </li>)}
    </ol>
  </section>;
}
export function RecordDetails({ collection, id, onClose, onCorrect }) {
  const { currentData: row, error, refetch } = useAttendanceDetailQuery({ collection, id }, { pollingInterval: 60000 });
  const punch = collection === "punches";
  const shift = row?.shift;
  const fields = row && {

    Shift: shift?.name, "Shift hours (IST)": shift && shift.startTime + " - " + shift.endTime + (shift.crossesMidnight ? " (next day)" : ""),
    ...(punch ? {
      "Office date": row.officeDate, "Punch time (IST)": punchTime(row), "Shift date": row.shiftDate,
      Status: row.isIgnored ? "Ignored" : "Active", Method: label(row.method), Source: label(row.source), Device: row.deviceId, Site: row.siteId, Vendor: row.vendor,
    } : {
      Department: row.employee?.department?.name, Date: row.date, Status: label(row.status), Punches: row.punchCount,
      ...(leaveLabel(row) && { "Approved leave": leaveLabel(row), "Leave request ID": row.leaveRequestId }),
      "Check in (IST)": row.checkInTime, "Check out (IST)": checkout(row),
      "Last punch (IST)": row.lastPunchTime, "Shift end (IST)": shiftEnd(row), State: phase(row),
      Scheduled: duration(row.scheduledMinutes), Worked: duration(row.workedMinutes),
      "Late minutes": row.lateMinutes, "Early leave minutes": row.earlyLeaveMinutes,
    }),
  };
  return <DirectoryDialog section="Attendance" title={punch ? "Punch Details" : "Attendance Details"} icon={punch ? Fingerprint : Clock3} onClose={onClose}>
    {error ? <p className="dialog-content" role="alert">{error.message} <button onClick={refetch} className="underline">Retry</button></p> :
      !fields ? <p className="dialog-content">Loading details...</p> :
        <div className="dialog-content">
          <h3 className="font-bold">{row.employee?.fullName} · {row.employee?.employeeCode}</h3>
          {punch ? <PunchDay row={row} /> : <PunchTimeline entries={row.punchTimeline} date={row.date} shift={shift} finalized={row.isFinalized} />}
          <dl className="grid grid-cols-2 gap-4">{Object.entries(fields).map(([key, value]) =>
          <div key={key}><dt className="text-xs text-[var(--color-text-muted)]">{key}</dt>
            <dd className="mt-1 break-words font-semibold">{value ?? "--"}</dd></div>)}</dl>
          {punch && onCorrect && <div className="mt-5 border-t border-[var(--color-border)] pt-4">
            <button className="rounded-xl border border-[var(--color-border)] px-4 py-2 text-sm font-semibold"
              onClick={() => onCorrect(row.isIgnored ? "restore" : "ignore", row)}>
              {row.isIgnored ? "Restore Punch" : "Ignore Punch"}
            </button>
          </div>}

        </div>}
  </DirectoryDialog>;
}

export function AttendanceForm({ manual, date, onClose, onSaved }) {
  const today = officeDate();
  const [employeeId, setEmployee] = useState("");
  const [scope, setScope] = useState(manual ? "employee" : "all");
  const [error, setError] = useState("");
  const employees = useReportingManagersQuery(undefined, { skip: scope !== "employee", refetchOnMountOrArgChange: true });
  const departments = useGetDepartmentOptionsQuery(undefined, { skip: scope !== "department" });
  const employee = employees.data?.find(item => item.id === employeeId);
  const [add, adding] = useManualPunchMutation();
  const [calculate, calculating] = useCalculateAttendanceMutation();
  const busy = adding.isLoading || calculating.isLoading;
  const title = manual ? "Add Manual Punch" : "Calculate Attendance";
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setError("");
    try {
      if (manual) {
        if (!values.confirmedShift) throw new Error("Verify the assigned shift before saving.");
        const body = manualBody(employee?.employeeCode, values.date, values.time);
        const result = await add(body).unwrap();
        onSaved(result.officeDate, "Punch recorded. Attendance updated for " + result.shiftDate + ".");
      } else {
        const body = calculationBody(values, officeDate());
        const result = await calculate(body).unwrap();
        const failures = result.failedEmployeeIds.length;
        onSaved(result.to, result.from + " to " + result.to + ": " + result.recordsCalculated +
          " records calculated for " + result.employeesProcessed + " employees." +
          (failures ? " Failed employees: " + result.failedEmployeeIds.join(", ") : ""), failures > 0);
      }
    } catch (failure) {
      setError(failure.message || "Could not save attendance.");
    }
  }
  return <DirectoryDialog section="Attendance" title={title} icon={manual ? Clock3 : Calculator} busy={busy} onClose={onClose}>
    <form onSubmit={submit}>
      <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2">
        {!manual && <label className="col-span-full">Calculate for
          <select className={field} value={scope} onChange={event => setScope(event.target.value)}>
            <option value="all">All employees</option><option value="department">One department</option><option value="employee">One employee</option>
          </select></label>}
        {scope === "employee" && <label className="col-span-full">Employee
          <select required className={field} name="employeeId" value={employeeId} onChange={event => setEmployee(event.target.value)}>
            <option value="">{employees.isFetching ? "Loading employees..." : "Select employee"}</option>
            {employees.data?.map(person => <option key={person.id} value={person.id}>{person.fullName} ({person.employeeCode})</option>)}
          </select></label>}
        {scope === "department" && <label className="col-span-full">Department
          <select required className={field} name="departmentId" defaultValue="">
            <option value="">{departments.isFetching ? "Loading departments..." : "Select department"}</option>
            {departments.data?.data.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select></label>}
        {manual ? <>
          <label className="col-span-full">Employee code<input className={field} readOnly value={employee?.employeeCode || ""} /></label>
          <PunchFields employeeId={employeeId} date={date} />

          <label>Method<input className={field} readOnly value="Manual" /></label>
          <label>Source<input className={field} readOnly value="Manual" /></label>
          <p className="col-span-full text-xs">Each entry records one punch and updates attendance automatically. Saved punches cannot be edited here.</p>
        </> : <>
          <label>From date<input className={field} type="date" name="from" required max={today} defaultValue={date} /></label>
          <label>To date<input className={field} type="date" name="to" required max={today} defaultValue={date} /></label>
          <p className="col-span-full text-xs">Recalculate up to 31 days using existing punches and assigned shifts.</p>
        </>}
        {employees.isError && <p role="alert">Unable to load employees.</p>}
        {departments.isError && <p role="alert">Unable to load departments.</p>}
        {error && <p role="alert">{error}</p>}
      </fieldset>
      <FormActions onClose={onClose} busy={busy}>{busy ? "Saving..." : title}</FormActions>
    </form>
  </DirectoryDialog>;
}
