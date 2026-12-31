import { BriefcaseBusiness, Contact, Files, Clock3 } from "lucide-react";
import "../attendance/AttendanceDetails.css";

export default function EmployeeProfileCard({ employee }) {
  const initials = employee.fullName.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase();
  const shift = employee.currentShift;
  const login = employee.user;
  return <div className="attendance-log">
    <section className="log-panel">
      <div className="log-person">
        <span className="log-avatar">{initials}</span>
        <div>
          <h3>{employee.fullName}</h3>
          <p className="log-sub">{[employee.employeeCode, employee.department?.name].filter(Boolean).join(" / ")}</p>
        </div>
        <span className="log-status" data-state={employee.isActive ? "ACTIVE" : "INACTIVE"}>
          {employee.isActive ? "Active" : "Inactive"}
        </span>
      </div>
      <div className="log-shift">
        <span><Clock3 size={15}/>{shift ? `${shift.name} / ${shift.startTime} – ${shift.endTime}` : "Shift unassigned"}</span>
      </div>
      <dl className="log-metrics">
        <div className="px-2"><dt>Designation</dt><dd>{employee.designation?.name || "Unassigned"}</dd></div>
        <div className="px-2"><dt>Joined on</dt><dd>{employee.dateOfJoining || "Not provided"}</dd></div>
      </dl>
    </section>
    <section className="log-panel">
      <div className="log-heading"><h3><BriefcaseBusiness size={17}/>Employment details</h3></div>
      <dl className="log-device">
        <div><dt>Department</dt><dd>{employee.department?.name || "Unassigned"}</dd></div>
        <div><dt>Reporting manager</dt><dd>{employee.reportingManager?.fullName || "Unassigned"}</dd></div>
        <div><dt>Employment type</dt><dd className="capitalize">{employee.employmentType?.toLowerCase().replaceAll("_", " ") || "Unspecified"}</dd></div>
        <div><dt>Login</dt><dd>{login ? `${login.role?.name || "Account"} (${login.isActive ? "active" : "inactive"})` : "Not created"}</dd></div>
      </dl>
    </section>
    <section className="log-panel">
      <div className="log-heading"><h3><Contact size={17}/>Contact details</h3></div>
      <dl className="grid gap-3 font-semibold sm:grid-cols-[3fr_2fr]">
        <div><dt>Email</dt><dd>{employee.email ? <a className="underline underline-offset-4" href={"mailto:" + employee.email}>{employee.email}</a> : "Not provided"}</dd></div>
        <div><dt>Phone</dt><dd>{employee.phone ? <a className="underline underline-offset-4" href={"tel:" + employee.phone}>{employee.phone}</a> : "Not provided"}</dd></div>
      </dl>
    </section>
    <section className="log-panel">
      <div className="log-heading"><h3><Files size={17}/>Uploaded documents</h3></div>
      <p className="log-sub">The document list is currently unavailable.</p>
    </section>
  </div>;
}
