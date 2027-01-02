import { useState } from "react";
import { useParams } from "react-router-dom";
import { CalendarDays, Pencil, UserRound, Building2, BadgeCheck, BriefcaseBusiness, ChevronDown } from "lucide-react";
import { hasPermission, PERMISSIONS } from "../auth/permissions";
import { useWorkspace } from "../context/WorkspaceContext";
import { useRecordQuery } from "../services/workforce";
import { useGetDepartmentOptionsQuery } from "../services/departmentApi";
import { getApiErrorMessage } from "../utils/apiError";
import EmployeeShift from "../components/employees/EmployeeShift";
import EmployeeCrudForm from "../components/employees/EmployeeCrudForm";
import EmployeeProfileCard from "../components/employees/EmployeeProfileCard";
import CompanyTimeBoundary from "../components/CompanyTimeBoundary";
import MonthlyHistory from "../components/attendance/MonthlyHistory";
import "./EmployeeDetails.css";
import { action } from "../components/DirectoryDialog";

function EditEmployee({ id, onClose, onSaved }) {
  const departments = useGetDepartmentOptionsQuery();
  return <EmployeeCrudForm mode="edit" id={id} onClose={onClose} onSaved={onSaved}
    departments={departments.data?.data ?? []}
    departmentsLoading={departments.isLoading}
    departmentsError={departments.isError ? getApiErrorMessage(departments.error, "Could not load departments.") : ""} />;
}

function Profile({ id }) {
  const { role } = useWorkspace();
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const canEdit = hasPermission(role, PERMISSIONS.EMPLOYEES_EDIT);
  const attendance = hasPermission(role, PERMISSIONS.ATTENDANCE_VIEW);
  const { currentData: employee, error, refetch } = useRecordQuery({ type: "TeamEmployee", id });
  if (error) return <p role="alert" className="rounded-xl border border-[var(--color-border)] p-5">
    {error.message} <button className="font-semibold underline" onClick={refetch}>Retry</button>
  </p>;
  if (!employee) return <p role="status">Loading employee...</p>;

  const initials = employee.fullName.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase();
  return <>
    <header className="employee-banner">
      <div aria-hidden="true" className="employee-initials">{initials}</div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="min-w-0 text-xl font-bold tracking-tight [overflow-wrap:anywhere] sm:text-2xl">{employee.fullName}</h1>
          <span className={"inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold " +
            (employee.isActive ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-600")}>
            <span className="size-1.5 rounded-full bg-current" />{employee.isActive ? "Active" : "Inactive"}
          </span>
        </div>
        <div className="employee-meta">
          <span><BadgeCheck size={15} />{employee.employeeCode}</span>
          {employee.designation?.name && <span><BriefcaseBusiness size={15} />{employee.designation.name}</span>}
          {employee.department?.name && <span><Building2 size={15} />{employee.department.name}</span>}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 max-sm:w-full">
        {attendance && <a href="#employee-attendance" className="inline-flex items-center gap-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-xs font-semibold xl:hidden">
          Attendance <ChevronDown size={15} />
        </a>}
        {canEdit && <button className={action + " inline-flex items-center gap-2"} onClick={() => {
          setSaved(false);
          setEditing(true);
        }}><Pencil size={16} />Edit employee</button>}
      </div>
    </header>
    {saved && <p role="status" className="rounded-xl bg-emerald-50 px-4 py-3 text-emerald-900">Employee details saved.</p>}
    <div className={"grid items-start gap-5 " + (attendance ? "xl:grid-cols-[minmax(0,4fr)_minmax(0,5fr)]" : "")}>
      <section className="employee-column">
        <h2 className="mb-3 flex items-center gap-2 text-base font-semibold"><UserRound size={18} />Employee profile</h2>
        <EmployeeProfileCard embedded employee={employee} shiftPanel={hasPermission(role, PERMISSIONS.SHIFTS_VIEW) && <EmployeeShift employee={employee} />} />
      </section>
      {attendance && <section id="employee-attendance" className="employee-column scroll-mt-24">
        <h2 className="mb-3 flex items-center gap-2 text-base font-semibold"><CalendarDays size={18} />Monthly attendance</h2>
        <CompanyTimeBoundary><MonthlyHistory embedded subject={employee} /></CompanyTimeBoundary>
      </section>}
    </div>
    {canEdit && editing && <EditEmployee id={id} onClose={() => setEditing(false)}
      onSaved={() => { setEditing(false); setSaved(true); }} />}
  </>;
}

export default function EmployeeDetails() {
  const { employeeId } = useParams();
  return <div className="employee-details mx-auto max-w-[1500px] space-y-5 text-sm">
    <Profile key={employeeId} id={employeeId} />
  </div>;
}
