import { useWorkspace } from "../../context/WorkspaceContext";
import { useEffect, useState } from "react";
import { useCurrentShiftQuery } from "../../services/shifts";
import { officeDate } from "../../services/attendanceData";
import { punchAssignment } from "../../services/punchAssignment";
import { field } from "../DirectoryDialog";

const clock = minutes => String(Math.floor(minutes / 60)).padStart(2, "0") + ":" + String(minutes % 60).padStart(2, "0");

export default function PunchFields({ employeeId, date, targetDate, onShiftDate }) {
  const { timezone } = useWorkspace();
  const [day, setDay] = useState(date);
  const [time, setTime] = useState("");
  const previousDate = day && new Date(Date.parse(day) - 86400000).toISOString().slice(0, 10);
  const options = { skip: !employeeId || !day, refetchOnMountOrArgChange: true };
  const today = useCurrentShiftQuery({ employeeId, date: day }, options);
  const yesterday = useCurrentShiftQuery({ employeeId, date: previousDate }, options);
  const error = today.error || yesterday.error;
  const current = today.currentData?.assignment?.shift;
  const previous = yesterday.currentData?.assignment?.shift;
  const match = time && punchAssignment(time, previous, current);
  const shiftDate = match?.previousDay ? previousDate : day;
  const mismatch = targetDate && targetDate !== shiftDate;
  const ready = employeeId && day && time && !error && !today.isFetching && !yesterday.isFetching;
  const shift = match?.shift;
  const resolved = ready && shift && !mismatch ? shiftDate : "";
  useEffect(() => { onShiftDate(resolved); }, [onShiftDate, resolved]);
  return <div className="col-span-full grid gap-3 sm:grid-cols-2">
    <label>Punch date ({timezone})<input required type="date" name="date" max={officeDate(timezone)} className={field}
      value={day} onChange={event => setDay(event.target.value)} /></label>
    <label>Time ({timezone})<input required type="time" name="time" className={field}
      value={time} onChange={event => setTime(event.target.value)} /></label>
    {targetDate && <p className="col-span-full text-xs">Correcting shift dated {targetDate}. For a punch after midnight, enter the actual next calendar date.</p>}
    {employeeId && day && time && <div className="col-span-full space-y-2 rounded-xl bg-[var(--color-surface-secondary)] p-3 text-sm" aria-live="polite">
      {error ? <p role="alert">Could not verify shifts. <button type="button" className="underline" onClick={() => { today.refetch(); yesterday.refetch(); }}>Retry</button></p>
        : !ready ? "Checking assigned shifts..." : !shift ? "No shift assigned for this punch. Check the employee’s schedule." : <>
          <strong>Expected shift · {shift.name} · {shiftDate} ({shift.startTime}–{shift.endTime} {timezone})</strong>
          {match.previousDay && <p>Punches through {clock(match.cutoff)} {timezone} belong to the previous shift, including the cutoff minute. This punch cannot start a new shift.</p>}
          {mismatch && <p role="alert">This punch belongs to a different shift date. Check the punch time and shift assignment before saving.</p>}
        </>}
    </div>}
    <label className="col-span-full flex items-start gap-2 text-sm">
      <input key={[employeeId, day, time, shiftDate, shift?.id].join("/")} type="checkbox" required
        disabled={!ready || !shift || !!mismatch} className="mt-1" name="confirmedShift" value={shiftDate} />
      I confirm the shift and shift date shown above.
    </label>
  </div>;
}
