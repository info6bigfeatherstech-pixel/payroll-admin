import { useState } from "react";
import { CalendarClock, Pencil } from "lucide-react";
import { PERMISSIONS, hasPermission } from "../../auth/permissions";
import { useWorkspace } from "../../context/WorkspaceContext";
import { useCurrentShiftQuery, useShiftPageQuery } from "../../services/shifts";
import { officeDate } from "../../utils/companyTime";
import ShiftDialog from "../ShiftDialog";

function Schedule({ assignment }) {
  const { shift, effectiveFrom, effectiveTo } = assignment;
  return <>
    <p className="employee-shift-name">{shift.name} <span>{shift.code}</span></p>
    <dl className="log-device mt-3">
      <div><dt>Working hours</dt><dd>{shift.startTime} &ndash; {shift.endTime}{shift.crossesMidnight && " (next day)"}</dd></div>
      <div><dt>Effective from</dt><dd>{effectiveFrom}{effectiveTo && " to " + effectiveTo}</dd></div>
      <div><dt>Break</dt><dd>{shift.breakMinutes} min</dd></div>
      <div><dt>Grace period</dt><dd>{shift.graceMinutes} min</dd></div>
      <div className="col-span-full"><dt>Weekly days off</dt><dd className="mt-1 flex flex-wrap gap-1.5">{shift.weeklyOffNames.length ? shift.weeklyOffNames.map(day =>
        <span key={day} className="rounded-lg bg-[var(--color-accent-light)] px-2 py-1 text-xs text-[var(--color-accent-dark)]">{day}</span>) : "None"}</dd></div>
    </dl>
    {shift.description && <p className="log-sub mt-3">{shift.description}</p>}
  </>;
}

export default function EmployeeShift({ employee }) {
  const { role, timezone } = useWorkspace();
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const current = useCurrentShiftQuery({ employeeId: employee.id });
  const assignment = current.currentData?.assignment;
  const today = timezone && officeDate(timezone);
  const checkUpcoming = !!today && !current.error && current.currentData !== undefined && (!assignment || !!assignment.effectiveTo);
  const latest = useShiftPageQuery({ assignments: true, employeeId: employee.id, pageSize: 1 },
    { skip: !checkUpcoming, refetchOnMountOrArgChange: true });
  const scheduled = checkUpcoming && latest.currentData?.data[0];
  const canAssign = employee.isActive && hasPermission(role, PERMISSIONS.SHIFTS_MANAGE);

  return <section className="log-panel">
    <div className="log-heading flex-wrap">
      <h3><CalendarClock size={17} />Shift details</h3>
      {canAssign && <button className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-accent-light)] px-3 py-2 text-xs font-semibold text-[var(--color-accent-dark)]"
        onClick={() => { setSaved(false); setEditing(true); }}>
        <Pencil size={14} />{assignment || employee.currentShift ? "Change shift" : "Assign shift"}
      </button>}
    </div>
    {saved && <p role="status" className="mb-3 text-sm font-semibold text-emerald-700">Shift assignment saved.</p>}
    {current.error ? <p role="alert">{current.error.message} <button className="underline" onClick={current.refetch}>Retry</button></p>
      : current.currentData === undefined ? <p role="status">Loading shift...</p>
      : assignment ? <Schedule assignment={assignment} /> : <p className="log-sub">Shift unassigned</p>}
    {checkUpcoming && latest.error && <p role="alert">Scheduled shift unavailable. <button className="underline" onClick={latest.refetch}>Retry</button></p>}
    {scheduled && scheduled.effectiveFrom > today && <div className="mt-4 border-t border-[var(--color-border)] pt-3">
      <h4 className="mb-2 text-xs font-bold text-[var(--color-accent-dark)]">Scheduled shift</h4>
      <Schedule assignment={scheduled} />
    </div>}
    {editing && canAssign && <ShiftDialog mode="assign" employee={employee} onClose={() => setEditing(false)}
      onSaved={() => { setEditing(false); setSaved(true); }} />}
  </section>;
}
