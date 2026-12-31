import EmployeeProfileCard from "./EmployeeProfileCard";
import CompanyTimeBoundary from "../CompanyTimeBoundary";
import MonthlyHistory from "../attendance/MonthlyHistory";
import { CalendarDays, UserRound, KeyRound, BriefcaseBusiness } from "lucide-react";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { useWorkspace } from "../../context/WorkspaceContext";
import { ROLES, PERMISSIONS, hasPermission, canAssignLoginRole, canManageIdentity } from "../../auth/permissions";
import { useDesignationOptionsQuery } from "../../services/directoryApi";
import { useRecordQuery, useReportingManagersQuery, useActiveRolesQuery, saveRecord } from "../../services/workforce";
import DirectoryDialog, { FormSection, field, FormActions, PasswordFields } from "../DirectoryDialog";

function Lookup({ label, name, selected, options, optional, emptyLabel, loading, error }) {
  return <label>{label}
    <select className={field} name={name} defaultValue={selected?.id || ""} required={!optional}>
      <option value="">{emptyLabel ?? (optional ? "None" : "Select " + label.toLowerCase())}</option>
      {selected && <option value={selected.id}>{selected.name || selected.fullName} (current)</option>}
      {options.filter(item => item.id !== selected?.id).map(item =>
        <option key={item.id} value={item.id}>{item.name || item.fullName} · {item.code || item.employeeCode}</option>)}
    </select>
    {loading && <span>Loading options…</span>}
    {error && <span role="alert">{error}</span>}
  </label>;
}

function LoginFields() {
  const { role } = useWorkspace();
  const canChooseRole = role === ROLES.SUPER_ADMIN || role === ROLES.HR;
  const { data = [], error, isLoading } = useActiveRolesQuery(undefined, { skip: !canChooseRole });
  return <>
    <FormSection title="Login details" icon={KeyRound}>
    <div className="col-span-full">
      {canChooseRole ? (
        <Lookup label="Login role (optional)" name="roleId" optional emptyLabel="Employee (default)"
          options={data.filter(item => item.code !== "EMPLOYEE" && canAssignLoginRole(role, item.code))} loading={isLoading}
          error={error && "Other roles could not be loaded. You can still use the default role."} />
      ) : (
        <label>Login role<input className={field} readOnly value="Employee (default)" /></label>
      )}
    </div>
    <PasswordFields/>
    </FormSection>
  </>;
}

function EmployeeFields({ employee, locked, departments, departmentsLoading, departmentsError }) {
  const jobs = useDesignationOptionsQuery(undefined, { refetchOnMountOrArgChange: 300 });
  const managers = useReportingManagersQuery();
  return <>
    <FormSection title="Employee details" icon={UserRound}>
    <label>Employee code<input className={field} name="employeeCode" placeholder="EMP-001" defaultValue={employee?.employeeCode}
      pattern="[A-Za-z0-9][A-Za-z0-9_\x2D]{1,29}" title="Use 2–30 letters, numbers, underscores or hyphens. Start with a letter or number." required/></label>
    <label>Email<input className={field} type="email" placeholder="name@company.com" maxLength={160} name="email" disabled={locked} required defaultValue={employee?.email}/></label>
    <label>First name<input className={field} name="firstName" required minLength={2} maxLength={80} defaultValue={employee?.firstName}/></label>
    <label>Last name<input className={field} name="lastName" required minLength={2} maxLength={80} defaultValue={employee?.lastName}/></label>
    <label>Phone (optional)<input className={field} name="phone" type="tel" pattern="[+]?[0-9]{10,15}" title="10–15 digits, optionally starting with +" defaultValue={employee?.phone}/></label>
    <label>Joining date<input className={field} name="dateOfJoining" required type="date" defaultValue={employee?.dateOfJoining}/></label>
    </FormSection>
    <FormSection title="Work assignment" icon={BriefcaseBusiness}>
    <Lookup label="Department" name="departmentId" selected={employee?.department} options={departments} loading={departmentsLoading} error={departmentsError}/>
    <Lookup label="Designation" name="designationId" selected={employee?.designation} options={jobs.data || []} loading={jobs.isLoading} error={jobs.error?.message}/>
    <Lookup label="Reporting manager" name="reportingManagerId" optional selected={employee?.reportingManager}
      options={(managers.data || []).filter(item => item.id !== employee?.id)} loading={managers.isLoading} error={managers.error?.message}/>
    <label>Employment type<select name="employmentType" className={field} required defaultValue={employee?.employmentType || ""}>
      <option value="">Select type</option>
      <option value="FULL_TIME">Full time</option><option value="PART_TIME">Part time</option>
      <option value="CONTRACT">Contract</option><option value="INTERN">Intern</option>
    </select></label>
    </FormSection>
    {locked && <p className="form-hint">Only an admin can change the email or active status for this login.</p>}
    {employee && !locked && !employee.isActive && <label className="col-span-full"><input type="checkbox" name="activate"/> Reactivate employee and linked login
      <span className="mt-1 block text-xs text-[var(--color-text-secondary)]">The department, designation and any assigned shift must be active.</span>
    </label>}
  </>;
}

export default function EmployeeCrudForm({ mode, id, onClose, onSaved, ...options }) {
  const dispatch = useDispatch();
  const { role } = useWorkspace();
  const { currentData: employee, error } = useRecordQuery({ type: "TeamEmployee", id }, { skip: !id });
  const [profile, setProfile] = useState(false);
  const showAttendance = mode === "view" && hasPermission(role, PERMISSIONS.ATTENDANCE_VIEW);
  const locked = !canManageIdentity(role, employee);
  const [login, setLogin] = useState(mode === "login");
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const titles = { add: "Add Employee", edit: "Edit Employee", login: "Create Login", view: "Employee Details" };
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const { password, confirm, roleId, activate, ...fields } = Object.fromEntries(new FormData(event.currentTarget));
    if (login && password !== confirm) return setFailure("Passwords do not match.");
    const credentials = roleId ? { roleId, password } : { password };
    const body = mode === "login" ? credentials : {
      ...fields,
      phone: fields.phone.trim() || null,
      reportingManagerId: fields.reportingManagerId || null,
      ...(activate && !locked && { isActive: true }),
      ...(login && { login: credentials }),
    };
    if (mode === "edit") {
      for (const relation of ["department", "designation", "reportingManager"]) {
        if (body[relation + "Id"] === (employee[relation]?.id ?? null)) delete body[relation + "Id"];
      }
    }
    setBusy(true);
    try {
      await saveRecord(dispatch, "TeamEmployee", id, body, mode);
      onSaved();
    } catch (err) {
      setFailure(err.message);
      setBusy(false);
    }
  }
  if (showAttendance && employee) {
    const SwitchIcon = profile ? CalendarDays : UserRound;
    const label = profile ? "Attendance" : "Employee profile";
    return <DirectoryDialog icon={profile ? UserRound : CalendarDays}
      title={profile ? "Employee profile" : "Monthly attendance"} section="Employee management" onClose={onClose}
      headerAction={<button type="button" aria-label={label} title={label} onClick={() => setProfile(value => !value)}
        className="flex items-center gap-2 rounded-xl bg-[var(--color-accent)] px-3 py-2 text-xs font-bold text-[var(--color-primary)] hover:brightness-105">
        <SwitchIcon size={18} /><span className="hidden sm:inline">{label}</span>
      </button>}>
      <div hidden={profile}>
        <CompanyTimeBoundary><MonthlyHistory key={employee.id} subject={employee} /></CompanyTimeBoundary>
      </div>
      {profile && <EmployeeProfileCard employee={employee} />}
    </DirectoryDialog>;
  }
  return <DirectoryDialog section="Employee Management" wide={mode === "add" || mode === "edit"} icon={mode === "login" ? KeyRound : UserRound} title={titles[mode]} busy={busy} onClose={onClose}>
    {employee && mode !== "view" && <h3 className="break-words border-b border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-5 py-3 text-xs font-semibold text-[var(--color-text-secondary)] sm:px-6">{employee.fullName} · {employee.email}</h3>}
    {id && !employee ? <p className="dialog-content" role="status">{error?.message || "Loading employee…"}</p> :
      mode === "view" ? <EmployeeProfileCard employee={employee}/> :
      mode === "login" && (!employee.isActive || employee.user) ? <p className="dialog-content">Login creation is unavailable for this employee.</p> :
      <form onSubmit={submit}>
        <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2">
          {mode !== "login" && <EmployeeFields locked={locked} employee={employee} {...options}/>}
          {mode === "add" && <label className="col-span-full"><input type="checkbox" checked={login} onChange={e => setLogin(e.target.checked)}/> <span>Create login account<small>Set a role and temporary password for this employee.</small></span></label>}
          {login && <LoginFields/>}
          {failure && <p className="col-span-full text-[var(--color-danger)]" role="alert">{failure}</p>}
        </fieldset>
        <FormActions busy={busy} onClose={onClose}>
          {busy ? "Saving..." : mode === "edit" ? "Save Changes" : titles[mode]}
        </FormActions>
      </form>}
  </DirectoryDialog>;
}
