import CompanyTimeBoundary from "./CompanyTimeBoundary";
import { useWorkspace } from "../context/WorkspaceContext";
import { useState } from "react";
import { CalendarClock, Clock3, UserRound } from "lucide-react";
import DirectoryDialog, { FormSection, field, FormActions } from "./DirectoryDialog";
import { useReportingManagersQuery } from "../services/workforce";
import { useShiftPageQuery, useCurrentShiftQuery, useShiftDetailQuery, useShiftOptionsQuery, useSaveShiftMutation } from "../services/shifts";
import { shiftBody } from "../services/shiftBody";
import { officeDate } from "../services/attendanceData";

const titles = { create: "Add Shift", edit: "Edit Shift", assign: "Assign Shift", deactivate: "Deactivate Shift", activate: "Activate Shift", view: "Shift Details" };
const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function ShiftFields({ shift = {}, readOnly, locked }) {
  return <>
    <FormSection title="Shift details" icon={CalendarClock}>
    <label>Shift name<input className={field} name="name" required minLength={2} maxLength={80} defaultValue={shift.name} placeholder="Morning shift" /></label>
    <label>Shift code<input className={field + " uppercase"} name="code" required maxLength={50} pattern="[A-Za-z][A-Za-z0-9_]{1,49}" title="Start with a letter. Use 2-50 letters, numbers or underscores." defaultValue={shift.code} placeholder="MORNING" /></label>
    </FormSection>
    <FormSection title="Working hours" icon={Clock3}>
    <fieldset disabled={locked} className="col-span-full grid gap-4 sm:grid-cols-2">
    <label>Start time<input className={field} type="time" name="startTime" required defaultValue={shift.startTime} /></label>
    <label>End time<input className={field} type="time" name="endTime" required defaultValue={shift.endTime} /></label>
    <label>Grace period (minutes)<input className={field} type="number" name="graceMinutes" min="0" max="180" required defaultValue={shift.graceMinutes ?? 0} /></label>
    <label>Break (minutes)<input className={field} type="number" name="breakMinutes" min="0" max="180" required defaultValue={shift.breakMinutes ?? 0} /></label>
    <fieldset className="col-span-full">
      <legend className="mb-2 text-xs font-semibold">Weekly days off</legend>
      <div className="weekday-options">{weekdays.map((day, index) =>
        <label key={day}><input type="checkbox" name="weeklyOffDays" value={index} defaultChecked={shift.weeklyOffDays?.includes(index)} />{day}</label>)}</div>
    </fieldset>
    </fieldset>
    </FormSection>
    {locked && <p className="form-hint">This shift has assignment history. Create a new shift to change its schedule.</p>}
    <label className="col-span-full">Description (optional)<textarea className={field} name="description" rows={2} maxLength={255} defaultValue={shift.description || ""} /></label>
    {!readOnly && !locked && <p className="form-hint">An earlier end time means the shift ends the next day. Once assigned, timing and weekly days off are locked.</p>}
  </>;
}

function AssignmentFields({ employee, shift }) {
  const { timezone } = useWorkspace();
  const [employeeId, setEmployeeId] = useState(employee?.id || "");
  const people = useReportingManagersQuery(undefined, { skip: !!employee });
  const shifts = useShiftOptionsQuery();
  const current = useCurrentShiftQuery({ employeeId }, { skip: !employeeId });
  const selected = current.currentData?.assignment;
  const active = shifts.data?.filter(item => item.isActive);
  return <>
    <FormSection title="Employee and schedule" icon={UserRound}>
    <label className="col-span-full">Employee
      <select className={field} name="employeeId" required value={employeeId} onChange={event => setEmployeeId(event.target.value)}>
        <option value="">{people.isLoading ? "Loading employees..." : "Select employee"}</option>
        {(employee ? [employee] : people.data || []).map(item =>
          <option key={item.id} value={item.id}>{item.fullName} ({item.employeeCode})</option>)}
      </select>
    </label>
    {employeeId && <p className="col-span-full text-xs" role="status">Current shift: {current.isFetching ? "Loading..." : current.isError ? "Unavailable" :
      selected ? selected.shift.name + " (" + selected.shift.startTime + " - " + selected.shift.endTime + ")" : "Unassigned"}</p>}
    <label>Shift
      <select key={active ? "loaded" : "loading"} className={field} name="shiftId" required defaultValue={shift?.id || ""}>
        <option value="">{shifts.isLoading ? "Loading shifts..." : "Select shift"}</option>
        {active?.map(item => <option key={item.id} value={item.id}>{item.name} ({item.startTime} - {item.endTime})</option>)}
      </select>
    </label>
    <label>Effective from<input className={field} type="date" name="effectiveFrom" required defaultValue={officeDate(timezone)} /></label>
    </FormSection>
    {active?.length === 0 && <p role="alert">Create or activate a shift first.</p>}
    {(people.error || shifts.error) && <p role="alert">{people.error?.message || shifts.error.message}</p>}
    <p className="form-hint">The previous assignment ends the day before the new shift starts.</p>
  </>;
}

export default function ShiftDialog(props) {
  return <CompanyTimeBoundary><ShiftDialogContent {...props} /></CompanyTimeBoundary>;
}

function ShiftDialogContent({ mode, shift, employee, onClose, onSaved }) {
  const [save, { isLoading: busy }] = useSaveShiftMutation();
  const [error, setError] = useState("");
  const readOnly = mode === "view";
  const detail = useShiftDetailQuery(shift?.id, { skip: !readOnly && mode !== "edit" });
  const history = useShiftPageQuery({ assignments: true, shiftId: shift?.id, pageSize: 1 },
    { skip: mode !== "edit", refetchOnMountOrArgChange: true });
  const locked = mode === "edit" && history.currentData?.data.length > 0;
  const title = titles[mode];
  async function submit(event) {
    event.preventDefault();
    if (busy || readOnly) return;
    setError("");
    try {
      const form = new FormData(event.currentTarget);
      let body;
      if (mode === "assign") body = Object.fromEntries(form);
      if (mode === "create" || mode === "edit") body = shiftBody(form, locked);
      if (mode === "activate") body = { isActive: true };
      await save({ mode, id: shift?.id, body }).unwrap();
      onSaved();
    } catch (failure) {
      setError(failure.message || "Unable to save shift.");
    }
  }
  return <DirectoryDialog title={title} section="Shifts" icon={CalendarClock} onClose={onClose} busy={busy}>
    {mode === "edit" && history.error ? <p className="dialog-content" role="alert">Could not check assignment history. <button onClick={history.refetch}>Retry</button></p> :
      detail.isLoading || (mode === "edit" && !history.currentData) ? <p className="dialog-content">Loading shift...</p> :
      detail.error ? <p className="dialog-content" role="alert">{detail.error.message}</p> :
      <form onSubmit={submit}>
        <fieldset disabled={busy || readOnly} className="grid gap-4 sm:grid-cols-2">
          {mode === "assign" ? <AssignmentFields employee={employee} shift={shift} /> :
            mode === "deactivate" || mode === "activate" ?
              <p className="col-span-full">{title.split(" ")[0]} <strong>{shift.name}</strong> ({shift.code})?</p> :
              <ShiftFields locked={locked} shift={detail.data} readOnly={readOnly} />}
          {error && <p role="alert">{error}</p>}
        </fieldset>
        {!readOnly && <FormActions danger={mode === "deactivate"} onClose={onClose} busy={busy}>{busy ? "Saving..." : mode === "edit" ? "Save Changes" : title}</FormActions>}
      </form>}
  </DirectoryDialog>;
}
