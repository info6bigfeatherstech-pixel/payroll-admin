import { MonthNotice } from "./MonthGuard";
import { useMonthGuard } from "./useMonthGuard";
import { useWorkspace } from "../../context/WorkspaceContext";
import PunchFields from "./PunchFields";
import { useState } from "react";
import { Calculator, Clock3 } from "lucide-react";
import DirectoryDialog, { FormSection, field, FormActions } from "../DirectoryDialog";
import { useCalculateAttendanceMutation, useManualPunchMutation } from "../../services/attendanceApi";
import { useReportingManagersQuery } from "../../services/workforce";
import { useGetDepartmentOptionsQuery } from "../../services/departmentApi";
import { officeDate } from "../../services/attendanceData";
import { calculationBody, manualBody } from "../../services/attendanceRecords";

export { default as RecordDetails } from "./AttendanceDetails";

export function AttendanceForm({ manual, date, onClose, onSaved }) {
  const { timezone } = useWorkspace();
  const today = officeDate(timezone);
  const [employeeId, setEmployee] = useState("");
  const [scope, setScope] = useState(manual ? "employee" : "all");
  const [error, setError] = useState("");
  const employees = useReportingManagersQuery(undefined, { skip: scope !== "employee", refetchOnMountOrArgChange: true });
  const departments = useGetDepartmentOptionsQuery(undefined, { skip: scope !== "department" });
  const employee = employees.data?.find(item => item.id === employeeId);
  const [add, adding] = useManualPunchMutation();
  const [calculate, calculating] = useCalculateAttendanceMutation();
  const busy = adding.isLoading || calculating.isLoading;
  const [from, setFrom] = useState(date);
  const [to, setTo] = useState(date);
  const [shiftDate, setShiftDate] = useState("");
  const guard = useMonthGuard(manual ? shiftDate : from, manual ? shiftDate : to);
  const title = manual ? "Add Manual Punch" : "Calculate Attendance";
  async function submit(event) {
    event.preventDefault();
    if (busy || guard.blocked) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setError("");
    try {
      if (manual) {
        if (!values.confirmedShift || values.confirmedShift !== shiftDate) throw new Error("Verify the assigned shift before saving.");
        const body = manualBody(employee?.employeeCode, values.date, values.time, timezone);
        const result = await add(body).unwrap();
        onSaved(result.officeDate, "Punch recorded. Attendance updated for " + result.shiftDate + ".");
      } else {
        const body = calculationBody(values, officeDate(timezone));
        const result = await calculate(body).unwrap();
        const failures = result.failedEmployeeIds.length;
        onSaved(result.to, result.from + " to " + result.to + ": " + result.recordsCalculated +
          " records calculated for " + result.employeesProcessed + " employees." +
          (failures ? " Failed employees: " + result.failedEmployeeIds.join(", ") : ""), failures > 0);
      }
    } catch (failure) {
      if (!guard.conflict(failure)) setError(failure.message || "Could not save attendance.");
    }
  }
  return <DirectoryDialog section="Attendance" title={title} icon={manual ? Clock3 : Calculator} busy={busy} onClose={onClose}>
    <form onSubmit={submit}>
      <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2">
        <FormSection icon={manual ? Clock3 : Calculator} title={manual ? "Punch details" : "Scope and dates"}>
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
          <PunchFields onShiftDate={setShiftDate} employeeId={employeeId} date={date} />

          <label>Method<input className={field} readOnly value="Manual" /></label>
          <label>Source<input className={field} readOnly value="Manual" /></label>
          <p className="form-hint">Each entry records one punch and updates attendance automatically. Saved punches cannot be edited here.</p>
        </> : <>
          <label>From date<input className={field} type="date" name="from" required max={today} value={from} onChange={e => setFrom(e.target.value)} /></label>
          <label>To date<input className={field} type="date" name="to" required max={today} value={to} onChange={e => setTo(e.target.value)} /></label>
          <p className="form-hint">Recalculate up to 31 days using existing punches and assigned shifts.</p>
        </>}
        </FormSection>
        {employees.isError && <p role="alert">Unable to load employees.</p>}
        {departments.isError && <p role="alert">Unable to load departments.</p>}
        <MonthNotice guard={guard} />
        {error && <p role="alert">{error}</p>}
      </fieldset>
      <FormActions disabled={guard.blocked} onClose={onClose} busy={busy}>{busy ? "Saving..." : title}</FormActions>
    </form>
  </DirectoryDialog>;
}
